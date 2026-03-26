"use client";

import { useEffect, useState } from "react";

interface Risk {
  id: string;
  threat: string;
  vulnerability: string;
  likelihood: number;
  impact: number;
  riskLevel: string;
  mitigation: string;
  assessedAt: string;
  asset: { name: string; category: string };
  assessedBy: { name: string };
}

interface Asset {
  id: string;
  name: string;
}

const riskColors: Record<string, string> = {
  CRITICAL: "bg-red-500 text-white",
  HIGH: "bg-orange-500 text-white",
  MEDIUM: "bg-yellow-400 text-gray-900",
  LOW: "bg-green-500 text-white",
};

export default function RiskPage() {
  const [risks, setRisks] = useState<Risk[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/risks").then((r) => r.json()).then(setRisks);
    fetch("/api/assets").then((r) => r.json()).then(setAssets);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const body = {
      assetId: form.get("assetId"),
      threat: form.get("threat"),
      vulnerability: form.get("vulnerability"),
      likelihood: Number(form.get("likelihood")),
      impact: Number(form.get("impact")),
      mitigation: form.get("mitigation"),
    };

    const res = await fetch("/api/risks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setLoading(false);
    if (res.ok) {
      setShowForm(false);
      fetch("/api/risks").then((r) => r.json()).then(setRisks);
    }
  }

  // 5x5 매트릭스 계산
  const matrix: Record<string, string> = {};
  for (const r of risks) {
    const key = `${r.likelihood}-${r.impact}`;
    const existing = matrix[key];
    if (!existing || riskPriority(r.riskLevel) > riskPriority(existing)) {
      matrix[key] = r.riskLevel;
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">위험평가</h1>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
          {showForm ? "닫기" : "+ 위험평가 추가"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 mb-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">대상 자산</label>
              <select name="assetId" required className="w-full px-3 py-2 border rounded-lg text-sm">
                <option value="">선택</option>
                {assets.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">위협</label>
              <input name="threat" required className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="예: SQL Injection" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">취약점</label>
              <input name="vulnerability" required className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="예: 입력값 검증 부족" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">대응 방안</label>
              <input name="mitigation" className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="예: WAF 도입" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">가능성 (1~5)</label>
              <select name="likelihood" required className="w-full px-3 py-2 border rounded-lg text-sm">
                {[1,2,3,4,5].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">영향도 (1~5)</label>
              <select name="impact" required className="w-full px-3 py-2 border rounded-lg text-sm">
                {[1,2,3,4,5].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" disabled={loading} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm disabled:opacity-50">
            {loading ? "등록 중..." : "등록"}
          </button>
        </form>
      )}

      {/* 5x5 위험 매트릭스 */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <h2 className="font-semibold mb-4">위험 매트릭스 (가능성 × 영향도)</h2>
        <div className="overflow-auto">
          <table className="w-full text-sm text-center">
            <thead>
              <tr>
                <th className="p-2 w-24"></th>
                {[1,2,3,4,5].map((i) => (
                  <th key={i} className="p-2 text-gray-600">영향 {i}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[5,4,3,2,1].map((l) => (
                <tr key={l}>
                  <td className="p-2 text-gray-600 font-medium">가능성 {l}</td>
                  {[1,2,3,4,5].map((i) => {
                    const score = l * i;
                    let bg = "bg-green-100";
                    if (score >= 16) bg = "bg-red-200";
                    else if (score >= 10) bg = "bg-orange-200";
                    else if (score >= 5) bg = "bg-yellow-100";

                    const key = `${l}-${i}`;
                    const hasRisk = matrix[key];

                    return (
                      <td key={i} className={`p-2 ${bg} border border-white rounded`}>
                        <div className="text-lg font-bold">{score}</div>
                        {hasRisk && (
                          <div className={`text-xs px-1 py-0.5 rounded mt-1 inline-block ${riskColors[hasRisk]}`}>
                            {risks.filter((r) => r.likelihood === l && r.impact === i).length}건
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 위험 목록 */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left px-4 py-3 font-medium">대상 자산</th>
              <th className="text-left px-4 py-3 font-medium">위협</th>
              <th className="text-left px-4 py-3 font-medium">취약점</th>
              <th className="text-center px-4 py-3 font-medium">가능성</th>
              <th className="text-center px-4 py-3 font-medium">영향</th>
              <th className="text-center px-4 py-3 font-medium">위험도</th>
              <th className="text-left px-4 py-3 font-medium">평가자</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {risks.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{r.asset.name}</td>
                <td className="px-4 py-3">{r.threat}</td>
                <td className="px-4 py-3 text-gray-600">{r.vulnerability}</td>
                <td className="px-4 py-3 text-center">{r.likelihood}</td>
                <td className="px-4 py-3 text-center">{r.impact}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${riskColors[r.riskLevel]}`}>{r.riskLevel}</span>
                </td>
                <td className="px-4 py-3 text-gray-600">{r.assessedBy.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function riskPriority(level: string): number {
  return { LOW: 1, MEDIUM: 2, HIGH: 3, CRITICAL: 4 }[level] || 0;
}
