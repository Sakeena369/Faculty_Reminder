import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Bell, AlertCircle, XCircle } from "lucide-react";

export default function DashboardHome({ isDark }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Dashboard stats error:", err);
        setLoading(false);
      });
  }, []);

  const cards = [
    { label: "Total Duties", value: stats?.totalDuties, icon: FileText, color: "blue" },
    { label: "Notifications Sent", value: stats?.notificationsSent, icon: Bell, color: "green" },
    { label: "Pending", value: stats?.pending, icon: AlertCircle, color: "yellow" },
    { label: "Failed", value: stats?.failed, icon: XCircle, color: "red" },
  ];

  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-bold ${isDark ? "text-white" : "text-gray-800"}`}>
        Dashboard Overview
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`p-6 rounded-xl ${
              isDark ? "bg-gray-800" : "bg-white"
            } shadow-lg`}
          >
            <div className="flex items-center justify-between mb-3">
              <card.icon className={`text-${card.color}-500`} size={32} />
            </div>

            <h3 className={`text-3xl font-bold ${isDark ? "text-white" : "text-gray-800"}`}>
              {loading ? "…" : card.value}
            </h3>

            <p className={isDark ? "text-gray-400" : "text-gray-600"}>
              {card.label}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
