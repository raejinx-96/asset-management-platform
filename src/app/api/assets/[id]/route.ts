import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const asset = await prisma.asset.findUnique({
    where: { id },
    include: {
      createdBy: { select: { name: true } },
      riskAssessments: { include: { assessedBy: { select: { name: true } } } },
    },
  });

  if (!asset) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(asset);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();

  const asset = await prisma.asset.update({
    where: { id },
    data: {
      name: body.name,
      category: body.category,
      classification: body.classification,
      status: body.status,
      owner: body.owner,
      location: body.location,
      description: body.description,
    },
  });

  await logAudit(session.userId, "UPDATE", `asset:${id}`, `자산 수정: ${asset.name}`);
  return NextResponse.json(asset);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (session.role !== "ADMIN") {
    return NextResponse.json({ error: "관리자만 삭제할 수 있습니다" }, { status: 403 });
  }

  const { id } = await params;
  const asset = await prisma.asset.delete({ where: { id } });

  await logAudit(session.userId, "DELETE", `asset:${id}`, `자산 삭제: ${asset.name}`);
  return NextResponse.json({ success: true });
}
