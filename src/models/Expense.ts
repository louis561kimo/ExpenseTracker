import { Schema, deleteModel, model, models, type InferSchemaType } from "mongoose";
import { CATEGORIES } from "@/lib/categories";

const expenseSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["expense", "income"], required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, default: "TWD" },
    category: { type: String, enum: CATEGORIES, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    // 使用者輸入的原始文字，方便日後追查 AI 解析結果
    rawText: { type: String, required: true },
  },
  { timestamps: true },
);

// 幾乎所有查詢都是「某使用者 + 日期區間」
expenseSchema.index({ user: 1, date: -1 });

export type Expense = InferSchemaType<typeof expenseSchema>;

// hot reload 時先刪掉舊 model 再重建，避免 OverwriteModelError 和沿用過期的 schema
if (models.Expense) deleteModel("Expense");
export const ExpenseModel = model("Expense", expenseSchema);
