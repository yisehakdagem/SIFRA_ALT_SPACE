import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";


export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const data = await request.json();
    
    const updateData: any = {
      Name: data.name,
      Description: data.description,
      Price: parseFloat(data.price),
      Status: data.status
    };
    if (data.imageUrl !== undefined) {
      updateData.ImageUrl = data.imageUrl;
    }

    const updatedMenuItem = await prisma.menuItem.update({
      where: { MenuItemID: id },
      data: updateData
    });
    return NextResponse.json(updatedMenuItem);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await prisma.menuItem.delete({ where: { MenuItemID: id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
