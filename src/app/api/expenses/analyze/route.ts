import Anthropic from "@anthropic-ai/sdk";
import { analyzeExpenseText, AnalysisRefusedError } from "@/lib/claude";
import { connectDB } from "@/lib/mongodb";
import { getSession, unauthorized } from "@/lib/session";
import { ExpenseModel } from "@/models/Expense";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return unauthorized();

  const body = await request.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) {
    return Response.json({ error: "請提供 text 欄位" }, { status: 400 });
  }

  try {
    const analysis = await analyzeExpenseText(text);

    await connectDB();
    const expenses = await ExpenseModel.insertMany(
      analysis.items.map((item) => ({
        ...item,
        user: session.userId,
        date: new Date(item.date),
        rawText: text,
      })),
    );

    return Response.json({ analysis, expenses }, { status: 201 });
  } catch (error) {
    if (error instanceof AnalysisRefusedError) {
      return Response.json({ error: error.message }, { status: 422 });
    }
    if (error instanceof Anthropic.RateLimitError) {
      return Response.json({ error: "AI 服務忙碌中，請稍後再試" }, { status: 429 });
    }
    if (error instanceof Anthropic.APIError) {
      console.error("Claude API error", error.status, error.message);
      return Response.json({ error: "AI 分析失敗" }, { status: 502 });
    }
    console.error(error);
    return Response.json({ error: "伺服器錯誤" }, { status: 500 });
  }
}
