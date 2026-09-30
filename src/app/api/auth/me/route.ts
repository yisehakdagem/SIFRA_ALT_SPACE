import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user: any = await getUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  let profileImage: string | null = null;
  try {
    const dbUser = await prisma.user.findUnique({
      where: { UserID: user.userId },
      select: { ProfileImage: true },
    });
    profileImage = dbUser?.ProfileImage || null;
  } catch (err) {
    // ignore lookup error, keep profileImage null
  }

  return NextResponse.json({
    user: {
      ...user,
      profileImage,
    },
  });
}

