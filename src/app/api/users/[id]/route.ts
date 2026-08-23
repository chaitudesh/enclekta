import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const roles = ["ADMIN", "MANAGER", "EMPLOYEE", "ACCOUNTS", "SALES"] as const;

function hasPrismaCode(error: unknown, code: string) {
  return typeof error === "object" && error !== null && "code" in error && error.code === code;
}

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
  return user?.role === "ADMIN" ? session : null;
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdmin();
    if (!session) return NextResponse.json({ message: "Forbidden" }, { status: 403 });

    const { id } = await params;
    const { name, email, password, role } = await req.json();
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!name?.trim() || !normalizedEmail || !roles.includes(role)) {
      return NextResponse.json({ message: "Name, email, and a valid role are required" }, { status: 400 });
    }
    if (password && password.length < 8) {
      return NextResponse.json({ message: "Password must be at least 8 characters" }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id },
      data: {
        name: name.trim(),
        email: normalizedEmail,
        role,
        ...(password ? { password: await bcrypt.hash(password, 10) } : {}),
      },
      select: { id: true, name: true, email: true, role: true, createdAt: true, updatedAt: true },
    });

    return NextResponse.json(user);
  } catch (error) {
    if (hasPrismaCode(error, "P2002")) return NextResponse.json({ message: "A user with this email already exists" }, { status: 409 });
    if (hasPrismaCode(error, "P2025")) return NextResponse.json({ message: "User not found" }, { status: 404 });
    console.error("PUT User error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAdmin();
    if (!session) return NextResponse.json({ message: "Forbidden" }, { status: 403 });

    const { id } = await params;
    if (id === session.user.id) {
      return NextResponse.json({ message: "You cannot delete your own account" }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.fileAttachment.deleteMany({ where: { uploadedById: id } }),
      prisma.user.delete({ where: { id } }),
    ]);

    return NextResponse.json({ message: "User deleted successfully" });
  } catch (error) {
    if (hasPrismaCode(error, "P2025")) return NextResponse.json({ message: "User not found" }, { status: 404 });
    console.error("DELETE User error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
