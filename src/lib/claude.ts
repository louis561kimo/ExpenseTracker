import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { CATEGORIES } from "@/lib/categories";

const client = new Anthropic();

const AnalysisSchema = z.object({
  items: z.array(
    z.object({
      type: z.enum(["expense", "income"]),
      amount: z.number(),
      currency: z.string().describe("ISO 4217 幣別代碼，沒提到就用 TWD"),
      category: z.enum(CATEGORIES),
      description: z.string().describe("簡短描述，例如「午餐便當」"),
      date: z.string().describe("YYYY-MM-DD"),
    }),
  ),
});

export type ExpenseAnalysis = z.infer<typeof AnalysisSchema>;

const SYSTEM_PROMPT = `你是記帳助理。使用者會用口語描述一筆或多筆收支，請拆解成結構化的記帳項目。
- 一段文字可能包含多筆項目，請逐筆列出；完全沒有收支資訊就回傳空陣列。
- 「昨天」「上週五」等相對日期請依使用者訊息中提供的今天日期換算。沒提到日期就用今天。
- 金額一律為正數，用 type 區分支出或收入。`;

export class AnalysisRefusedError extends Error {}

export async function analyzeExpenseText(text: string): Promise<ExpenseAnalysis> {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei" }).format(new Date());

  const response = await client.messages.parse({
    model: "claude-haiku-5-5",
    max_tokens: 16000,
    output_config: {
      effort: "low",
      format: zodOutputFormat(AnalysisSchema),
    },
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: `今天是 ${today}。\n\n${text}` }],
  });

  if (response.stop_reason === "refusal") {
    throw new AnalysisRefusedError(response.stop_details?.explanation ?? "AI 拒絕處理這段文字");
  }
  if (!response.parsed_output) {
    throw new Error(`AI 回傳格式無法解析 (stop_reason: ${response.stop_reason})`);
  }
  return response.parsed_output;
}
