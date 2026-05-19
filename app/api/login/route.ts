import { compare } from "bcryptjs";
import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { roleHomes } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { asRole } from "@/lib/model-types";
import { sessionCookieName } from "@/lib/auth";

export async function POST(request: Request) {
  const formData = await request.formData();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await compare(password, user.passwordHash))) {
    return NextResponse.redirect(new URL("/login?error=invalid", request.url), 303);
  }

  if (user.status === "SUSPENDED") {
    return NextResponse.redirect(new URL("/login?error=suspended", request.url), 303);
  }

  const token = randomBytes(32).toString("hex");
  await prisma.session.create({
    data: {
      token,
      userId: user.id,
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14)
    }
  });

  const response = NextResponse.redirect(new URL(roleHomes[asRole(user.role)], request.url), 303);
  response.cookies.set(sessionCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14
  });
  return response;
}
