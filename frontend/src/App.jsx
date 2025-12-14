import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Toast from "./components/Toast";

import DashboardHome from "./pages/DashboardHome";
import UploadCsvPage from "./pages/UploadCsvPage";
import DutiesPage from "./pages/DutiesPage";
import LogsPage from "./pages/LogsPage";
import LoginPage from "./pages/LoginPage";

import useToast from "./hooks/useToast";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isDark, setIsDark] = useState(false);
  const { toasts, addToast } = useToast();

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (token) setIsLoggedIn(true);
  }, []);

  const handleLogin = () => {
    localStorage.setItem("adminToken", "dummy-token");
    setIsLoggedIn(true);
    addToast("Login successful!", "success");
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    setIsLoggedIn(false);
    addToast("Logged out successfully", "info");
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} isDark={isDark} />;
  }

  return (
    <div className={`min-h-screen ${isDark ? "bg-gray-900" : "bg-gray-100"}`}>
      <Toast toasts={toasts} />

      <Sidebar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        isDark={isDark}
      />

      <Navbar
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        isDark={isDark}
        setIsDark={setIsDark}
        onLogout={handleLogout}
      />

      <main className="lg:ml-64 pt-20 p-6">
        <AnimatePresence mode="wait">
          {currentPage === "dashboard" && (
            <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <DashboardHome isDark={isDark} />
            </motion.div>
          )}

          {currentPage === "upload" && (
            <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <UploadCsvPage isDark={isDark} addToast={addToast} />
            </motion.div>
          )}

          {currentPage === "duties" && (
            <motion.div key="duties" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <DutiesPage isDark={isDark} addToast={addToast} />
            </motion.div>
          )}

          {currentPage === "logs" && (
            <motion.div key="logs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <LogsPage isDark={isDark} addToast={addToast} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
