import { connectDB } from "@/lib/mongodb";
import { getSession, unauthorized } from "@/lib/session";
import { ExpenseModel } from "@/models/Expense";

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;

// GET /api/expenses?from=YYYY-MM-DD&to=YYYY-MM-DD（含頭尾）
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();

  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  if ((from && !DAY_KEY.test(from)) || (to && !DAY_KEY.test(to))) {
    return Response.json({ error: "from / to 格式須為 YYYY-MM-DD" }, { status: 400 });
  }

  const dateFilter: Record<string, Date> = {};
  if (from) dateFilter.$gte = new Date(`${from}T00:00:00Z`);
  if (to) dateFilter.$lte = new Date(`${to}T00:00:00Z`);

  try {
    await connectDB();
    const expenses = await ExpenseModel.find({
      user: session.userId,
      ...(from || to ? { date: dateFilter } : {}),
    })
      .sort({ date: -1, createdAt: -1 })
      .limit(1000)
      .lean();
    return Response.json({ expenses });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "讀取記錄失敗" }, { status: 500 });
  }
}
