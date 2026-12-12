import { Schema, deleteModel, model, models, type InferSchemaType } from "mongoose";

export const ROLES = ["user", "admin"] as const;

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // 預設查詢不帶出密碼雜湊，需要時用 .select("+passwordHash")
    passwordHash: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true },
    role: { type: String, enum: ROLES, required: true, default: "user" },
  },
  { timestamps: true },
);

export type User = InferSchemaType<typeof userSchema>;

// hot reload 時先刪掉舊 model 再重建，避免 OverwriteModelError 和沿用過期的 schema
if (models.User) deleteModel("User");
export const UserModel = model("User", userSchema);
