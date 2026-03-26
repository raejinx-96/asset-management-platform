import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const risks = await prisma.riskAssessment.findMany({
    include: {
      asset: { select: { name: true, category: true } },
      assessedBy: { select: { name: true } },
    },
    orderBy: { assessedAt: "desc" },
  });

  return NextResponse.json(risks);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { assetId, threat, vulnerability, likelihood, impact, mitigation } = body;

  if (!assetId || !threat || !vulnerability || !likelihood || !impact) {
    return NextResponse.json({ error: "필수 필드를 입력하세요" }, { status: 400 });
  }

  const score = likelihood * impact;
  let riskLevel = "LOW";
  if (score >= 16) riskLevel = "CRITICAL";
  else if (score >= 10) riskLevel = "HIGH";
  else if (score >= 5) riskLevel = "MEDIUM";

  const risk = await prisma.riskAssessment.create({
    data: {
      assetId,
      threat,
      vulnerability,
      likelihood,
      impact,
      riskLevel,
      mitigation: mitigation || "",
      assessedById: session.userId,
    },
  });

  await logAudit(session.userId, "CREATE", `risk:${risk.id}`, `위험평가 등록: ${threat}`);

  return NextResponse.json(risk, { status: 201 });
}
