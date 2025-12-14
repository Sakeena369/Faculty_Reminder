import React, { useState } from "react";
import { motion } from "framer-motion";
import { Upload } from "lucide-react";

export default function UploadCsvPage({ isDark, addToast }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFileSelect(e.dataTransfer.files[0]);
  };

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile.name.endsWith(".csv")) {
      addToast("Please upload a CSV file", "error");
      return;
    }
    setFile(selectedFile);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const lines = text.split("\n").filter((l) => l.trim());
      const headers = lines[0].split(",").map((h) => h.trim());
      const rows = lines.slice(1, 11).map((line) =>
        line.split(",").map((cell) => cell.trim())
      );
      setPreview({ headers, rows });
    };
    reader.readAsText(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) {
      addToast("Please select a file first", "error");
      return;
    }

    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload/csv", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        addToast("CSV Uploaded Successfully!", "success");
        setFile(null);
        setPreview(null);
      } else {
        addToast(data.error || "Upload failed", "error");
      }
    } catch (error) {
      addToast("Network error. Try again.", "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className={`text-2xl font-bold ${isDark ? "text-white" : "text-gray-800"}`}>
        Upload CSV File
      </h2>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-8 rounded-xl ${isDark ? "bg-gray-800" : "bg-white"} shadow-lg`}
      >
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${
            dragActive
              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
              : isDark
              ? "border-gray-600"
              : "border-gray-300"
          }`}
        >
          <Upload
            className={`mx-auto mb-4 ${isDark ? "text-gray-400" : "text-gray-500"}`}
            size={48}
          />

          <p
            className={`text-lg font-medium mb-2 ${
              isDark ? "text-gray-300" : "text-gray-700"
            }`}
          >
            {file ? file.name : "Drop your CSV here"}
          </p>

          <p className={isDark ? "text-gray-500" : "text-gray-500"}>
            or click to browse
          </p>

          <input
            type="file"
            accept=".csv"
            onChange={(e) => e.target.files[0] && handleFileSelect(e.target.files[0])}
            className="hidden"
            id="file-upload"
          />

          <label htmlFor="file-upload">
            <motion.span
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-block px-6 py-3 bg-blue-500 text-white rounded-lg cursor-pointer hover:bg-blue-600"
            >
              Select File
            </motion.span>
          </label>
        </div>

        {/* CSV preview */}
        {preview && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6">
            <h3 className={`text-lg font-semibold mb-3 ${isDark ? "text-white" : "text-gray-800"}`}>
              Preview (First 10 rows)
            </h3>

            <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
              <table className="w-full">
                <thead className={isDark ? "bg-gray-700" : "bg-gray-50"}>
                  <tr>
                    {preview.headers.map((h, i) => (
                      <th key={i} className={`px-4 py-3 text-left ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className={isDark ? "bg-gray-800" : "bg-white"}>
                  {preview.rows.map((row, i) => (
                    <tr key={i} className={isDark ? "border-gray-700" : "border-gray-200"}>
                      {row.map((cell, j) => (
                        <td key={j} className={`px-4 py-3 ${isDark ? "text-gray-300" : "text-gray-700"}`}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Upload buttons */}
        {file && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 flex justify-end gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setFile(null);
                setPreview(null);
              }}
              className={`px-6 py-3 rounded-lg font-medium ${
                isDark ? "bg-gray-700 text-gray-300" : "bg-gray-200 text-gray-700"
              }`}
            >
              Cancel
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={uploading}
              onClick={handleUpload}
              className="px-6 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 disabled:opacity-50 flex items-center gap-2"
            >
              {uploading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={20} />
                  Upload CSV
                </>
              )}
            </motion.button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
