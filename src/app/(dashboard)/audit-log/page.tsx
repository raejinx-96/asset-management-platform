"use client";

import { useEffect, useState } from "react";

interface AuditLog {
  id: string;
  action: string;
  target: string;
  detail: string;
  timestamp: string;
  user: { name: string; email: string };
}

const actionColors: Record<string, string> = {
  LOGIN: "bg-blue-100 text-blue-800",
  LOGOUT: "bg-gray-100 text-gray-800",
  CREATE: "bg-green-100 text-green-800",
  UPDATE: "bg-yellow-100 text-yellow-800",
  DELETE: "bg-red-100 text-red-800",
};

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    fetch("/api/audit-logs").then((r) => r.json()).then(setLogs);
  }, []);

  const filtered = filter ? logs.filter((l) => l.action === filter) : logs;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">감사 로그</h1>
        <div className="flex gap-2">
          {["", "LOGIN", "LOGOUT", "CREATE", "UPDATE", "DELETE"].map((action) => (
            <button
              key={action}
              onClick={() => setFilter(action)}
              className={`px-3 py-1.5 rounded-lg text-sm transition ${
                filter === action ? "bg-blue-600 text-white" : "bg-white border border-gray-300 hover:bg-gray-50"
              }`}
            >
              {action || "전체"}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left px-4 py-3 font-medium">시간</th>
              <th className="text-left px-4 py-3 font-medium">사용자</th>
              <th className="text-left px-4 py-3 font-medium">행동</th>
              <th className="text-left px-4 py-3 font-medium">대상</th>
              <th className="text-left px-4 py-3 font-medium">상세</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((log) => (
              <tr key={log.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                  {new Date(log.timestamp).toLocaleString("ko-KR")}
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium">{log.user.name}</div>
                  <div className="text-gray-400 text-xs">{log.user.email}</div>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${actionColors[log.action] || "bg-gray-100"}`}>
                    {log.action}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600 font-mono text-xs">{log.target}</td>
                <td className="px-4 py-3 text-gray-600">{log.detail}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">로그가 없습니다</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
