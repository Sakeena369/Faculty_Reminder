import { motion } from "framer-motion";
import { Menu, X, Sun, Moon, User, LogOut } from "lucide-react";

export default function Navbar({
  isOpen,
  setIsOpen,
  isDark,
  setIsDark,
  onLogout,
}) {
  return (
    <div
      className={`fixed top-0 right-0 left-0 lg:left-64 h-16 ${
        isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
      } border-b shadow-sm z-30 flex items-center justify-between px-6`}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`lg:hidden ${isDark ? "text-gray-300" : "text-gray-700"}`}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <div className="flex-1" />

      <div className="flex items-center gap-4">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsDark(!isDark)}
          className={`p-2 rounded-lg ${
            isDark ? "bg-gray-700 text-yellow-400" : "bg-gray-100 text-gray-700"
          }`}
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </motion.button>

        <div
          className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
            isDark ? "bg-gray-700" : "bg-gray-100"
          }`}
        >
          <User size={18} className={isDark ? "text-gray-300" : "text-gray-700"} />
          <span className={isDark ? "text-gray-300" : "text-gray-700"}>
            Admin
          </span>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onLogout}
          className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
        >
          <LogOut size={18} />
          <span className="hidden sm:inline">Logout</span>
        </motion.button>
      </div>
    </div>
  );
}
