import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, ChevronLeft, ChevronRight } from "lucide-react";

export default function LogsPage({ isDark, addToast }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const perPage = 10;

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const response = await fetch("/api/logs");
      const data = await response.json();
      setLogs(data.logs || []);
    } catch (e) {
      addToast("Failed to load logs", "error");
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === "all" ? logs : logs.filter((l) => l.status === filter);

  const paginated = filtered.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.ceil(filtered.length / perPage);

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className={`h-20 rounded-lg animate-pulse ${
              isDark ? "bg-gray-800" : "bg-gray-200"
            }`}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2
          className={`text-2xl font-bold ${
            isDark ? "text-white" : "text-gray-800"
          }`}
        >
          Notification Logs
        </h2>

        {/* Filters */}
        <div className="flex gap-2">
          {["all", "sent", "failed"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg font-medium capitalize ${
                filter === f
                  ? "bg-blue-500 text-white"
                  : isDark
                  ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Logs list */}
      <div className="space-y-3">
        {paginated.map((log, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`p-4 rounded-lg shadow-md flex items-start gap-4 ${
              isDark ? "bg-gray-800" : "bg-white"
            }`}
          >
            {/* Icon */}
            <div
              className={`p-2 rounded-lg ${
                log.status === "sent"
                  ? "bg-green-100 text-green-600"
                  : "bg-red-100 text-red-600"
              }`}
            >
              {log.channel === "email" ? <Mail size={20} /> : <Phone size={20} />}
            </div>

            {/* Details */}
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4
                  className={`font-semibold ${
                    isDark ? "text-white" : "text-gray-800"
                  }`}
                >
                  {log.facultyName || "Unknown"}
                </h4>

                <span
                  className={`px-2 py-1 text-xs rounded-full ${
                    log.status === "sent"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {log.status}
                </span>
              </div>

              <p className={isDark ? "text-gray-400" : "text-gray-600"}>
                {log.type} via {log.channel}
              </p>

              {log.errorMessage && (
                <p className="text-sm text-red-500 mt-1">
                  {log.errorMessage}
                </p>
              )}
            </div>

            <span className={isDark ? "text-gray-500 text-xs" : "text-gray-500 text-xs"}>
              {log.sentAt ? new Date(log.sentAt).toLocaleString() : "—"}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className={isDark ? "text-gray-400" : "text-gray-600"}>
            Page {page} of {totalPages}
          </span>

          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className={`p-2 rounded-lg ${
                isDark
                  ? "bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800"
                  : "bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100"
              } disabled:opacity-50`}
            >
              <ChevronLeft size={20} />
            </button>

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className={`p-2 rounded-lg ${
                isDark
                  ? "bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800"
                  : "bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100"
              } disabled:opacity-50`}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
