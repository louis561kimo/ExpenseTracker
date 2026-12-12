import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { createSession } from "@/lib/session";
import { UserModel } from "@/models/User";

const RegisterSchema = z.object({
  email: z.email("Email 格式不正確"),
  password: z.string().min(8, "密碼至少 8 個字元").max(72, "密碼最多 72 個字元"),
  name: z.string().trim().max(50).optional(),
});

export async function POST(request: Request) {
  const parsed = RegisterSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { password, name } = parsed.data;
  const email = parsed.data.email.toLowerCase();

  try {
    await connectDB();
    if (await UserModel.exists({ email })) {
      return Response.json({ error: "這個 Email 已經註冊過了" }, { status: 409 });
    }

    // role 一律由後端決定，不接受前端傳入
    const user = await UserModel.create({
      email,
      passwordHash: await bcrypt.hash(password, 10),
      name: name || email.split("@")[0],
    });
    await createSession({ userId: user.id, role: user.role });

    return Response.json(
      { user: { id: user.id, email: user.email, name: user.name, role: user.role } },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);
    return Response.json({ error: "註冊失敗" }, { status: 500 });
  }
}
