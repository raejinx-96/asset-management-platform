"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface RiskAssessment {
  id: string;
  threat: string;
  vulnerability: string;
  likelihood: number;
  impact: number;
  riskLevel: string;
  mitigation: string;
  assessedAt: string;
  assessedBy: { name: string };
}

interface Asset {
  id: string;
  name: string;
  category: string;
  classification: string;
  status: string;
  owner: string;
  location: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  createdBy: { name: string };
  riskAssessments: RiskAssessment[];
}

const categoryLabels: Record<string, string> = { SERVER: "서버", PC: "PC/단말", SOFTWARE: "소프트웨어", DATA: "데이터" };
const classLabels: Record<string, string> = { PUBLIC: "공개", INTERNAL: "내부용", CONFIDENTIAL: "기밀", SECRET: "극비" };
const statusLabels: Record<string, string> = { ACTIVE: "사용 중", MAINTENANCE: "점검 중", DISPOSED: "폐기" };
const riskColors: Record<string, string> = { CRITICAL: "bg-red-100 text-red-800", HIGH: "bg-orange-100 text-orange-800", MEDIUM: "bg-yellow-100 text-yellow-800", LOW: "bg-green-100 text-green-800" };

export default function AssetDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [asset, setAsset] = useState<Asset | null>(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    fetch(`/api/assets/${id}`).then((r) => r.json()).then(setAsset);
  }, [id]);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = Object.fromEntries(form.entries());

    const res = await fetch(`/api/assets/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      const updated = await res.json();
      setAsset((prev) => prev ? { ...prev, ...updated } : prev);
      setEditing(false);
    }
  }

  async function handleDelete() {
    if (!confirm("이 자산을 삭제하시겠습니까?")) return;
    const res = await fetch(`/api/assets/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/assets");
      router.refresh();
    } else {
      const data = await res.json();
      alert(data.error || "삭제 실패");
    }
  }

  if (!asset) return <div className="text-gray-400">로딩 중...</div>;

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{asset.name}</h1>
        <div className="flex gap-2">
          <button onClick={() => setEditing(!editing)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
            {editing ? "취소" : "수정"}
          </button>
          <button onClick={handleDelete} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">
            삭제
          </button>
        </div>
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1">자산명</label><input name="name" defaultValue={asset.name} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">소유자</label><input name="owner" defaultValue={asset.owner} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
            <div><label className="block text-sm font-medium mb-1">카테고리</label>
              <select name="category" defaultValue={asset.category} className="w-full px-3 py-2 border rounded-lg text-sm">
                <option value="SERVER">서버</option><option value="PC">PC/단말</option><option value="SOFTWARE">소프트웨어</option><option value="DATA">데이터</option>
              </select>
            </div>
            <div><label className="block text-sm font-medium mb-1">분류등급</label>
              <select name="classification" defaultValue={asset.classification} className="w-full px-3 py-2 border rounded-lg text-sm">
                <option value="PUBLIC">공개</option><option value="INTERNAL">내부용</option><option value="CONFIDENTIAL">기밀</option><option value="SECRET">극비</option>
              </select>
            </div>
            <div><label className="block text-sm font-medium mb-1">상태</label>
              <select name="status" defaultValue={asset.status} className="w-full px-3 py-2 border rounded-lg text-sm">
                <option value="ACTIVE">사용 중</option><option value="MAINTENANCE">점검 중</option><option value="DISPOSED">폐기</option>
              </select>
            </div>
            <div><label className="block text-sm font-medium mb-1">위치</label><input name="location" defaultValue={asset.location} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
          </div>
          <div><label className="block text-sm font-medium mb-1">설명</label><textarea name="description" defaultValue={asset.description} rows={3} className="w-full px-3 py-2 border rounded-lg text-sm" /></div>
          <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">저장</button>
        </form>
      ) : (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-sm">
            <Info label="카테고리" value={categoryLabels[asset.category]} />
            <Info label="분류등급" value={classLabels[asset.classification]} badge className={riskColors[asset.classification] || "bg-gray-100"} />
            <Info label="상태" value={statusLabels[asset.status]} />
            <Info label="소유자" value={asset.owner} />
            <Info label="위치" value={asset.location} />
            <Info label="등록자" value={asset.createdBy.name} />
            <Info label="등록일" value={new Date(asset.createdAt).toLocaleDateString("ko-KR")} />
            <Info label="수정일" value={new Date(asset.updatedAt).toLocaleDateString("ko-KR")} />
          </div>
          {asset.description && <p className="mt-4 text-sm text-gray-600 border-t pt-4">{asset.description}</p>}
        </div>
      )}

      {/* 위험평가 */}
      {asset.riskAssessments.length > 0 && (
        <div className="mt-6 bg-white rounded-xl shadow-sm p-6">
          <h2 className="font-semibold mb-4">위험평가 이력</h2>
          <div className="space-y-3">
            {asset.riskAssessments.map((r) => (
              <div key={r.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{r.threat}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${riskColors[r.riskLevel]}`}>{r.riskLevel}</span>
                </div>
                <p className="text-sm text-gray-600">취약점: {r.vulnerability}</p>
                <div className="flex gap-4 mt-2 text-xs text-gray-400">
                  <span>가능성: {r.likelihood}/5</span>
                  <span>영향: {r.impact}/5</span>
                  <span>평가자: {r.assessedBy.name}</span>
                  <span>{new Date(r.assessedAt).toLocaleDateString("ko-KR")}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Info({ label, value, badge, className }: { label: string; value: string; badge?: boolean; className?: string }) {
  return (
    <div>
      <span className="text-gray-500">{label}</span>
      <p className="mt-0.5 font-medium">
        {badge ? <span className={`px-2 py-0.5 rounded-full text-xs ${className}`}>{value}</span> : value}
      </p>
    </div>
  );
}
