import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";


export async function PUT(req: Request) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const data = await req.json();
    const { phone, address, profileImage } = data;

    const updateData: any = {
      Phone: phone,
      Address: address,
    };

    if (profileImage !== undefined) {
      updateData.ProfileImage = profileImage;
    }

    const updatedUser = await prisma.user.update({
      where: { UserID: user.userId as string },
      data: updateData,
    });

    return NextResponse.json({ success: true, user: updatedUser });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
