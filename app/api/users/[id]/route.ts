import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { updateUserSchema } from "@/lib/validators/user";
import bcrypt from "bcryptjs";

async function authorizeAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "admin") {
    return null;
  }
  return session;
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await authorizeAdmin();
  if (!session) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = updateUserSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { message: "Invalid payload", errors: parsed.error.flatten() },
      { status: 400 }
    );
  }

  await connectDB();

  const updatePayload = { ...parsed.data } as Record<string, unknown>;

  if (parsed.data.password) {
    updatePayload.password = await bcrypt.hash(parsed.data.password, 10);
  }

  const updated = await User.findByIdAndUpdate(params.id, updatePayload, {
    new: true,
    runValidators: true,
  }).select("-password");

  if (!updated) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }

  return NextResponse.json({ message: "User updated", data: updated });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await authorizeAdmin();
  if (!session) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  await connectDB();
  const deleted = await User.findByIdAndDelete(params.id).select("-password");

  if (!deleted) {
    return NextResponse.json({ message: "User not found" }, { status: 404 });
  }

  return NextResponse.json({ message: "User removed", data: deleted });
}

