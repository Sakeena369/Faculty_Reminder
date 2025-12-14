import { motion } from "framer-motion";
import { Home, Upload, FileText, Bell } from "lucide-react";

export default function Sidebar({
  currentPage,
  setCurrentPage,
  isOpen,
  setIsOpen,
  isDark,
}) {
  const menuItems = [
    { id: "dashboard", icon: Home, label: "Dashboard" },
    { id: "upload", icon: Upload, label: "Upload CSV" },
    { id: "duties", icon: FileText, label: "View Duties" },
    { id: "logs", icon: Bell, label: "Notification Logs" },
  ];

  return (
    <>
      <motion.div
        initial={false}
        animate={{ x: isOpen ? 0 : -280 }}
        className={`fixed top-0 left-0 h-full w-64 ${
          isDark ? "bg-gray-800" : "bg-white"
        } shadow-xl z-40 lg:translate-x-0`}
      >
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h1
            className={`text-xl font-bold ${
              isDark ? "text-white" : "text-gray-800"
            }`}
          >
            Faculty Exam Duty
          </h1>
          <p className={isDark ? "text-gray-400" : "text-gray-600"}>
            Admin Dashboard
          </p>
        </div>

        <nav className="p-4 space-y-2">
          {menuItems.map((item) => (
            <motion.button
              key={item.id}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setCurrentPage(item.id);
                if (window.innerWidth < 1024) setIsOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                currentPage === item.id
                  ? isDark
                    ? "bg-blue-600 text-white"
                    : "bg-blue-500 text-white"
                  : isDark
                  ? "text-gray-300 hover:bg-gray-700"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </motion.button>
          ))}
        </nav>
      </motion.div>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
        />
      )}
    </>
  );
}
