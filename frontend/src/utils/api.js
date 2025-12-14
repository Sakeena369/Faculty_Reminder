const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

export async function apiUploadCSV(formData) {
  const res = await fetch(`${API_BASE}/api/upload/csv`, {
    method: "POST",
    body: formData,
  });

  return res.json();
}

export async function apiGetDuties() {
  const res = await fetch(`${API_BASE}/api/duties`);
  return res.json();
}

export async function apiGetLogs() {
  const res = await fetch(`${API_BASE}/api/logs`);
  return res.json();
}
