import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { createUserSchema } from "@/lib/validators/user";

async function ensureDb() {
  await connectDB();
}

async function ensureAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") {
    return null;
  }
  return session;
}

export async function GET() {
  const session = await ensureAdmin();
  if (!session) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  await ensureDb();
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  return NextResponse.json({ data: users });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = createUserSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { message: "Invalid payload", errors: parsed.error.flatten() },
      { status: 400 }
    );
  }

  await ensureDb();
  const userCount = await User.countDocuments();
  const session = await getServerSession(authOptions);

  if (userCount > 0 && session?.user?.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { name, email, password, role } = parsed.data;
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const user = await User.create({
      name,
      email,
      role: userCount === 0 ? "admin" : role,
      password: hashedPassword,
    });

    const safeUser = user.toObject();
    delete safeUser.password;

    return NextResponse.json(
      { message: "User created", data: safeUser },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create user";
    return NextResponse.json({ message }, { status: 500 });
  }
}

