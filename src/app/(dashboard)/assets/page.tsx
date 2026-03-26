"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Asset {
  id: string;
  name: string;
  category: string;
  classification: string;
  status: string;
  owner: string;
  location: string;
  createdAt: string;
}

const categoryLabels: Record<string, string> = { SERVER: "서버", PC: "PC/단말", SOFTWARE: "소프트웨어", DATA: "데이터" };
const classLabels: Record<string, string> = { PUBLIC: "공개", INTERNAL: "내부용", CONFIDENTIAL: "기밀", SECRET: "극비" };
const statusLabels: Record<string, string> = { ACTIVE: "사용 중", MAINTENANCE: "점검 중", DISPOSED: "폐기" };
const classColors: Record<string, string> = { PUBLIC: "bg-green-100 text-green-800", INTERNAL: "bg-blue-100 text-blue-800", CONFIDENTIAL: "bg-yellow-100 text-yellow-800", SECRET: "bg-red-100 text-red-800" };
const statusColors: Record<string, string> = { ACTIVE: "bg-green-100 text-green-800", MAINTENANCE: "bg-yellow-100 text-yellow-800", DISPOSED: "bg-gray-100 text-gray-800" };

export default function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (categoryFilter) params.set("category", categoryFilter);
    if (classFilter) params.set("classification", classFilter);
    if (statusFilter) params.set("status", statusFilter);
    fetch(`/api/assets?${params}`)
      .then((r) => r.json())
      .then(setAssets);
  }, [search, categoryFilter, classFilter, statusFilter]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">자산 목록</h1>
        <Link
          href="/assets/new"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
        >
          + 자산 등록
        </Link>
      </div>

      {/* 필터 */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex gap-4 flex-wrap">
        <input
          type="text"
          placeholder="검색 (이름, 소유자, 위치)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
          <option value="">전체 카테고리</option>
          {Object.entries(categoryLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
          <option value="">전체 등급</option>
          {Object.entries(classLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
          <option value="">전체 상태</option>
          {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {/* 테이블 */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left px-4 py-3 font-medium">자산명</th>
              <th className="text-left px-4 py-3 font-medium">카테고리</th>
              <th className="text-left px-4 py-3 font-medium">분류등급</th>
              <th className="text-left px-4 py-3 font-medium">상태</th>
              <th className="text-left px-4 py-3 font-medium">소유자</th>
              <th className="text-left px-4 py-3 font-medium">위치</th>
              <th className="text-left px-4 py-3 font-medium">등록일</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {assets.map((asset) => (
              <tr key={asset.id} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3">
                  <Link href={`/assets/${asset.id}`} className="text-blue-600 hover:underline font-medium">
                    {asset.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-gray-600">{categoryLabels[asset.category] || asset.category}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${classColors[asset.classification] || ""}`}>
                    {classLabels[asset.classification] || asset.classification}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[asset.status] || ""}`}>
                    {statusLabels[asset.status] || asset.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600">{asset.owner}</td>
                <td className="px-4 py-3 text-gray-600">{asset.location}</td>
                <td className="px-4 py-3 text-gray-400">{new Date(asset.createdAt).toLocaleDateString("ko-KR")}</td>
              </tr>
            ))}
            {assets.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">등록된 자산이 없습니다</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
