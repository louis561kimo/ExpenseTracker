import { Types } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { getSession, unauthorized } from "@/lib/session";
import { ExpenseModel } from "@/models/Expense";

// GET /api/expenses/stats?period=month&value=2026-11
// GET /api/expenses/stats?period=year&value=2026
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();

  const { searchParams } = new URL(request.url);
  const period = searchParams.get("period");
  const value = searchParams.get("value") ?? "";

  let start: Date;
  let end: Date;
  if (period === "month" && /^\d{4}-\d{2}$/.test(value)) {
    const [year, month] = value.split("-").map(Number);
    start = new Date(Date.UTC(year, month - 1, 1));
    end = new Date(Date.UTC(year, month, 1));
  } else if (period === "year" && /^\d{4}$/.test(value)) {
    start = new Date(Date.UTC(Number(value), 0, 1));
    end = new Date(Date.UTC(Number(value) + 1, 0, 1));
  } else {
    return Response.json(
      { error: "請帶 period=month&value=YYYY-MM 或 period=year&value=YYYY" },
      { status: 400 },
    );
  }

  try {
    await connectDB();
    // aggregate 不會自動轉型，userId 要手動轉成 ObjectId
    const user = new Types.ObjectId(session.userId);
    const match = { $match: { user, date: { $gte: start, $lt: end } } };
    const [byCategory, byMonth] = await Promise.all([
      ExpenseModel.aggregate<{ _id: { type: string; category: string }; total: number; count: number }>([
        match,
        {
          $group: {
            _id: { type: "$type", category: "$category" },
            total: { $sum: "$amount" },
            count: { $sum: 1 },
          },
        },
        { $sort: { total: -1 } },
      ]),
      period === "year"
        ? ExpenseModel.aggregate<{ _id: number; total: number }>([
            { $match: { user, date: { $gte: start, $lt: end }, type: "expense" } },
            { $group: { _id: { $month: "$date" }, total: { $sum: "$amount" } } },
          ])
        : Promise.resolve([]),
    ]);

    const categories = byCategory.map(({ _id, total, count }) => ({
      type: _id.type,
      category: _id.category,
      total,
      count,
    }));
    const sumOf = (type: string) =>
      categories.filter((c) => c.type === type).reduce((sum, c) => sum + c.total, 0);

    const monthly =
      period === "year"
        ? Array.from({ length: 12 }, (_, i) => byMonth.find((m) => m._id === i + 1)?.total ?? 0)
        : null;

    return Response.json({
      totalExpense: sumOf("expense"),
      totalIncome: sumOf("income"),
      categories,
      monthly,
    });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "讀取統計失敗" }, { status: 500 });
  }
}
