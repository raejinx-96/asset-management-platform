import { prisma } from "@/lib/prisma";

const categoryLabels: Record<string, string> = {
  SERVER: "서버",
  PC: "PC/단말",
  SOFTWARE: "소프트웨어",
  DATA: "데이터",
};

const classLabels: Record<string, string> = {
  PUBLIC: "공개",
  INTERNAL: "내부용",
  CONFIDENTIAL: "기밀",
  SECRET: "극비",
};

const statusLabels: Record<string, string> = {
  ACTIVE: "사용 중",
  MAINTENANCE: "점검 중",
  DISPOSED: "폐기",
};

const riskColors: Record<string, string> = {
  CRITICAL: "bg-red-500",
  HIGH: "bg-orange-500",
  MEDIUM: "bg-yellow-500",
  LOW: "bg-green-500",
};

export default async function DashboardPage() {
  const [assets, risks, recentLogs] = await Promise.all([
    prisma.asset.findMany(),
    prisma.riskAssessment.findMany({ include: { asset: true } }),
    prisma.auditLog.findMany({
      include: { user: true },
      orderBy: { timestamp: "desc" },
      take: 5,
    }),
  ]);

  const totalAssets = assets.length;
  const activeAssets = assets.filter((a) => a.status === "ACTIVE").length;
  const criticalRisks = risks.filter((r) => r.riskLevel === "CRITICAL").length;
  const highRisks = risks.filter((r) => r.riskLevel === "HIGH").length;

  // 카테고리별 통계
  const byCategory = Object.entries(
    assets.reduce((acc, a) => {
      acc[a.category] = (acc[a.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  );

  // 분류등급별 통계
  const byClassification = Object.entries(
    assets.reduce((acc, a) => {
      acc[a.classification] = (acc[a.classification] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  );

  // 위험도별 통계
  const byRiskLevel = Object.entries(
    risks.reduce((acc, r) => {
      acc[r.riskLevel] = (acc[r.riskLevel] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">대시보드</h1>

      {/* 요약 카드 */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard label="전체 자산" value={totalAssets} color="bg-blue-500" />
        <StatCard label="사용 중" value={activeAssets} color="bg-green-500" />
        <StatCard label="위험 (Critical)" value={criticalRisks} color="bg-red-500" />
        <StatCard label="위험 (High)" value={highRisks} color="bg-orange-500" />
      </div>

      <div className="grid grid-cols-3 gap-6 mb-8">
        {/* 카테고리별 */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold mb-4">카테고리별 자산</h3>
          <div className="space-y-3">
            {byCategory.map(([cat, count]) => (
              <BarItem key={cat} label={categoryLabels[cat] || cat} value={count} total={totalAssets} color="bg-blue-500" />
            ))}
          </div>
        </div>

        {/* 분류등급별 */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold mb-4">분류등급별 자산</h3>
          <div className="space-y-3">
            {byClassification.map(([cls, count]) => (
              <BarItem key={cls} label={classLabels[cls] || cls} value={count} total={totalAssets} color="bg-purple-500" />
            ))}
          </div>
        </div>

        {/* 위험도별 */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="font-semibold mb-4">위험도 분포</h3>
          <div className="space-y-3">
            {byRiskLevel.map(([level, count]) => (
              <BarItem key={level} label={level} value={count} total={risks.length} color={riskColors[level] || "bg-gray-500"} />
            ))}
          </div>
        </div>
      </div>

      {/* 최근 감사 로그 */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="font-semibold mb-4">최근 활동</h3>
        <div className="space-y-3">
          {recentLogs.map((log) => (
            <div key={log.id} className="flex items-center justify-between text-sm py-2 border-b border-gray-100 last:border-0">
              <div className="flex items-center gap-3">
                <span className={`px-2 py-0.5 rounded text-xs font-medium text-white ${
                  log.action === "LOGIN" ? "bg-blue-500" :
                  log.action === "CREATE" ? "bg-green-500" :
                  log.action === "UPDATE" ? "bg-yellow-500" :
                  log.action === "DELETE" ? "bg-red-500" : "bg-gray-500"
                }`}>
                  {log.action}
                </span>
                <span className="text-gray-700">{log.detail || log.target}</span>
              </div>
              <div className="flex items-center gap-4 text-gray-400">
                <span>{log.user.name}</span>
                <span>{new Date(log.timestamp).toLocaleString("ko-KR")}</span>
              </div>
            </div>
          ))}
          {recentLogs.length === 0 && <p className="text-gray-400 text-sm">활동 기록이 없습니다</p>}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <p className="text-sm text-gray-500">{label}</p>
      <div className="flex items-center gap-3 mt-2">
        <div className={`w-3 h-3 rounded-full ${color}`} />
        <span className="text-3xl font-bold">{value}</span>
      </div>
    </div>
  );
}

function BarItem({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const pct = total > 0 ? (value / total) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium">{value}</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div className={`h-2 rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
