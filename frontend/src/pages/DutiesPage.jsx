import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

export default function DutiesPage({ isDark, addToast }) {
  const [duties, setDuties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 10;

  useEffect(() => {
    fetchDuties();
  }, []);

  const fetchDuties = async () => {
    try {
      const response = await fetch("/api/duties");
      const data = await response.json();
      setDuties(data.duties || []);
    } catch (error) {
      addToast("Failed to load duties", "error");
    } finally {
      setLoading(false);
    }
  };

  const filtered = duties.filter((duty) => {
    const text = search.toLowerCase();
    return (
      duty.facultyName?.toLowerCase().includes(text) ||
      duty.facultyEmail?.toLowerCase().includes(text) ||
      duty.facultyPhone?.toLowerCase().includes(text)
    );
  });

  const paginated = filtered.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.ceil(filtered.length / perPage);

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className={`h-16 rounded-lg animate-pulse ${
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
          Faculty Duties
        </h2>

        {/* Search bar */}
        <div className="relative w-full sm:w-64">
          <Search
            size={20}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full pl-10 pr-4 py-2 rounded-lg border ${
              isDark
                ? "bg-gray-800 border-gray-700 text-white"
                : "bg-white border-gray-300"
            }`}
          />
        </div>
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`rounded-xl overflow-hidden shadow-lg ${
          isDark ? "bg-gray-800" : "bg-white"
        }`}
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className={isDark ? "bg-gray-700" : "bg-gray-50"}>
              <tr>
                {["Name", "Email", "Phone", "Date/Time", "Session", "Type"].map(
                  (header) => (
                    <th
                      key={header}
                      className={`px-6 py-4 text-left text-sm font-semibold ${
                        isDark ? "text-gray-300" : "text-gray-700"
                      }`}
                    >
                      {header}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {paginated.map((duty, i) => (
                <motion.tr
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className={`border-t ${
                    isDark
                      ? "border-gray-700 hover:bg-gray-750"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <td className={isDark ? "text-gray-300 px-6 py-4" : "px-6 py-4 text-gray-700"}>
                    {duty.facultyName || "—"}
                  </td>
                  <td className={isDark ? "text-gray-300 px-6 py-4" : "px-6 py-4 text-gray-700"}>
                    {duty.facultyEmail || "—"}
                  </td>
                  <td className={isDark ? "text-gray-300 px-6 py-4" : "px-6 py-4 text-gray-700"}>
                    {duty.facultyPhone || "—"}
                  </td>
                  <td className={isDark ? "text-gray-300 px-6 py-4" : "px-6 py-4 text-gray-700"}>
                    {duty.dutyDate ? new Date(duty.dutyDate).toLocaleString() : "—"}
                  </td>
                  <td className={isDark ? "text-gray-300 px-6 py-4" : "px-6 py-4 text-gray-700"}>
                    {duty.session}
                  </td>
                  <td className={isDark ? "text-gray-300 px-6 py-4" : "px-6 py-4 text-gray-700"}>
                    {duty.dutyType}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div
            className={`flex items-center justify-between px-6 py-4 border-t ${
              isDark ? "border-gray-700" : "border-gray-200"
            }`}
          >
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
      </motion.div>
    </div>
  );
}
