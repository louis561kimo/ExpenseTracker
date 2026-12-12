import { connectDB } from "@/lib/mongodb";
import { getSession, unauthorized } from "@/lib/session";
import { UserModel } from "@/models/User";

export async function GET() {
  const session = await getSession();
  if (!session) return unauthorized();

  await connectDB();
  const user = await UserModel.findById(session.userId);
  if (!user) return unauthorized();

  return Response.json({
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  });
}
