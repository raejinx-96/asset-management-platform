import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const classification = searchParams.get("classification");
  const status = searchParams.get("status");
  const search = searchParams.get("search");

  const where: Record<string, unknown> = {};
  if (category) where.category = category;
  if (classification) where.classification = classification;
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { owner: { contains: search } },
      { location: { contains: search } },
    ];
  }

  const assets = await prisma.asset.findMany({
    where,
    include: { createdBy: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(assets);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { name, category, classification, status, owner, location, description } = body;

  if (!name || !category || !owner || !location) {
    return NextResponse.json({ error: "필수 필드를 입력하세요" }, { status: 400 });
  }

  const asset = await prisma.asset.create({
    data: {
      name,
      category,
      classification: classification || "INTERNAL",
      status: status || "ACTIVE",
      owner,
      location,
      description: description || "",
      createdById: session.userId,
    },
  });

  await logAudit(session.userId, "CREATE", `asset:${asset.id}`, `자산 등록: ${name}`);

  return NextResponse.json(asset, { status: 201 });
}
