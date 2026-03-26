import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL,
});

async function main() {
  const adminPassword = await bcrypt.hash("admin123", 12);
  const userPassword = await bcrypt.hash("user123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@company.com" },
    update: {},
    create: {
      email: "admin@company.com",
      password: adminPassword,
      name: "관리자",
      role: "ADMIN",
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "user@company.com" },
    update: {},
    create: {
      email: "user@company.com",
      password: userPassword,
      name: "김보안",
      role: "USER",
    },
  });

  const assets = [
    { name: "웹서버-PRD-01", category: "SERVER", classification: "CONFIDENTIAL", status: "ACTIVE", owner: "인프라팀", location: "AWS ap-northeast-2", description: "프로덕션 웹 애플리케이션 서버" },
    { name: "DB서버-PRD-01", category: "SERVER", classification: "SECRET", status: "ACTIVE", owner: "DBA팀", location: "AWS ap-northeast-2", description: "프로덕션 데이터베이스 서버 (고객 PII 포함)" },
    { name: "개발용 노트북-DEV-15", category: "PC", classification: "INTERNAL", status: "ACTIVE", owner: "개발팀", location: "본사 3층", description: "개발자 업무용 노트북" },
    { name: "ERP 시스템", category: "SOFTWARE", classification: "CONFIDENTIAL", status: "ACTIVE", owner: "경영지원팀", location: "SaaS", description: "전사 자원관리 시스템" },
    { name: "고객 개인정보 DB", category: "DATA", classification: "SECRET", status: "ACTIVE", owner: "개인정보보호팀", location: "DB서버-PRD-01", description: "고객 이름, 연락처, 결제정보" },
    { name: "사내 메신저", category: "SOFTWARE", classification: "INTERNAL", status: "ACTIVE", owner: "IT운영팀", location: "온프레미스", description: "Slack 대체 사내 메신저" },
    { name: "백업서버-BKP-01", category: "SERVER", classification: "CONFIDENTIAL", status: "MAINTENANCE", owner: "인프라팀", location: "IDC 분당", description: "일일 백업 서버 (점검 중)" },
    { name: "퇴직자 노트북-HR-03", category: "PC", classification: "INTERNAL", status: "DISPOSED", owner: "HR팀", location: "본사 B1 창고", description: "퇴직자 반납 장비 (초기화 완료)" },
    { name: "마케팅 분석 데이터", category: "DATA", classification: "CONFIDENTIAL", status: "ACTIVE", owner: "마케팅팀", location: "S3 버킷", description: "캠페인 성과 분석 데이터셋" },
    { name: "VPN Gateway", category: "SERVER", classification: "CONFIDENTIAL", status: "ACTIVE", owner: "보안팀", location: "AWS ap-northeast-2", description: "원격 접속용 VPN 게이트웨이" },
  ];

  for (const asset of assets) {
    await prisma.asset.create({
      data: { ...asset, createdById: admin.id },
    });
  }

  const allAssets = await prisma.asset.findMany();

  const risks = [
    { assetIdx: 0, threat: "DDoS 공격", vulnerability: "WAF 미설정", likelihood: 3, impact: 5 },
    { assetIdx: 1, threat: "SQL Injection", vulnerability: "입력값 검증 부족", likelihood: 2, impact: 5 },
    { assetIdx: 1, threat: "내부자 데이터 유출", vulnerability: "접근 로그 미비", likelihood: 3, impact: 5 },
    { assetIdx: 4, threat: "개인정보 유출", vulnerability: "암호화 미적용 컬럼 존재", likelihood: 2, impact: 5 },
    { assetIdx: 3, threat: "비인가 접근", vulnerability: "공유 계정 사용", likelihood: 4, impact: 4 },
    { assetIdx: 9, threat: "VPN 취약점 악용", vulnerability: "패치 지연", likelihood: 3, impact: 4 },
    { assetIdx: 2, threat: "악성코드 감염", vulnerability: "EDR 미설치", likelihood: 3, impact: 3 },
    { assetIdx: 5, threat: "데이터 도청", vulnerability: "E2E 암호화 미적용", likelihood: 2, impact: 3 },
  ];

  for (const risk of risks) {
    const score = risk.likelihood * risk.impact;
    let riskLevel = "LOW";
    if (score >= 16) riskLevel = "CRITICAL";
    else if (score >= 10) riskLevel = "HIGH";
    else if (score >= 5) riskLevel = "MEDIUM";

    await prisma.riskAssessment.create({
      data: {
        assetId: allAssets[risk.assetIdx].id,
        threat: risk.threat,
        vulnerability: risk.vulnerability,
        likelihood: risk.likelihood,
        impact: risk.impact,
        riskLevel,
        mitigation: "",
        assessedById: admin.id,
      },
    });
  }

  console.log("Seed completed: 2 users, 10 assets, 8 risk assessments");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
