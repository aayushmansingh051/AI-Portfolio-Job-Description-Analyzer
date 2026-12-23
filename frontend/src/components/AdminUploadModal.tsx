import { useState } from "react";
import { createPortal } from "react-dom";
import { Award, FileText, FolderPlus, Lock, Upload, X } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

type Tab = "resume" | "project" | "certificate";

export function AdminUploadModal({ onUpdated }: { onUpdated: () => void }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("resume");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Resume state
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  // Project state
  const [projTitle, setProjTitle] = useState("");
  const [projDesc, setProjDesc] = useState("");
  const [projCat, setProjCat] = useState("AI/ML");
  const [projLive, setProjLive] = useState("");
  const [projGithub, setProjGithub] = useState("");

  // Certificate state
  const [certTitle, setCertTitle] = useState("");
  const [certIssuer, setCertIssuer] = useState("");
  const [certDate, setCertDate] = useState("");
  const [certUrl, setCertUrl] = useState("");
  const [certFile, setCertFile] = useState<File | null>(null);

  const handleResumeUpload = async () => {
    if (!password || !resumeFile) return;
    setLoading(true);
    setStatus(null);
    const formData = new FormData();
    formData.append("password", password);
    formData.append("file", resumeFile);

    try {
      const res = await fetch(`${API_URL}/admin/upload-resume`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus(`Error: ${data.detail || "Upload failed"}`);
        return;
      }
      setStatus("Resume updated and AI re-indexed.");
      setResumeFile(null);
      onUpdated();
    } catch {
      setStatus("Error: Could not reach backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddProject = async () => {
    if (!password || !projTitle.trim() || !projDesc.trim()) return;
    setLoading(true);
    setStatus(null);
    const formData = new FormData();
    formData.append("password", password);
    formData.append("title", projTitle);
    formData.append("description", projDesc);
    formData.append("category", projCat);
    if (projLive.trim()) formData.append("live_url", projLive.trim());
    if (projGithub.trim()) formData.append("github_url", projGithub.trim());

    try {
      const res = await fetch(`${API_URL}/admin/add-project`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus(`Error: ${data.detail || "Failed to add project"}`);
        return;
      }
      setStatus("Project added.");
      setProjTitle("");
      setProjDesc("");
      setProjLive("");
      setProjGithub("");
      onUpdated();
    } catch {
      setStatus("Error: Could not reach backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddCert = async () => {
    if (!password || !certTitle.trim()) return;
    setLoading(true);
    setStatus(null);
    const formData = new FormData();
    formData.append("password", password);
    formData.append("title", certTitle);
    if (certIssuer.trim()) formData.append("issuer", certIssuer.trim());
    if (certDate.trim()) formData.append("issued_date", certDate.trim());
    if (certUrl.trim()) formData.append("verify_url", certUrl.trim());
    if (certFile) formData.append("file", certFile);

    try {
      const res = await fetch(`${API_URL}/admin/add-certificate`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus(`Error: ${data.detail || "Failed to add certificate"}`);
        return;
      }
      setStatus("Certificate added.");
      setCertTitle("");
      setCertIssuer("");
      setCertDate("");
      setCertUrl("");
      setCertFile(null);
      onUpdated();
    } catch {
      setStatus("Error: Could not reach backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-lg border border-zinc-800 px-3 py-1.5 text-xs text-zinc-400 transition hover:border-[#a5a6f6]/60 hover:text-white"
      >
        <Lock className="h-3.5 w-3.5" />
        Admin
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-black/75 p-4 pt-20 pb-10 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          >
            <div
              className="relative w-full max-w-lg rounded-2xl border border-zinc-800 bg-[#0b0b10] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">
                  Admin Dashboard
                </h3>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Password field shared across all tabs */}
              <div className="mt-4">
                <label className="text-xs text-zinc-400">Admin Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-[#a5a6f6]"
                />
              </div>

              {/* Tabs */}
              <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border border-zinc-800 bg-zinc-950 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setTab("resume");
                    setStatus(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 font-medium transition ${
                    tab === "resume"
                      ? "bg-[#a5a6f6] text-[#0b0b10]"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  Resume
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab("project");
                    setStatus(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 font-medium transition ${
                    tab === "project"
                      ? "bg-[#a5a6f6] text-[#0b0b10]"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <FolderPlus className="h-3.5 w-3.5" />
                  Project
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab("certificate");
                    setStatus(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 font-medium transition ${
                    tab === "certificate"
                      ? "bg-[#a5a6f6] text-[#0b0b10]"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <Award className="h-3.5 w-3.5" />
                  Certificate
                </button>
              </div>

              <div className="mt-5 space-y-4">
                {tab === "resume" && (
                  <>
                    <div>
                      <label className="text-xs text-zinc-400">
                        Updated Resume (PDF)
                      </label>
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={(e) =>
                          setResumeFile(e.target.files?.[0] || null)
                        }
                        className="mt-1 block w-full text-xs text-zinc-400 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-800 file:px-3 file:py-1.5 file:text-zinc-200"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleResumeUpload}
                      disabled={loading || !password || !resumeFile}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#a5a6f6] py-2.5 text-sm font-semibold text-[#0b0b10] hover:bg-[#b8b9ff] disabled:opacity-50"
                    >
                      <Upload className="h-4 w-4" />
                      {loading ? "Uploading..." : "Upload & Refresh AI"}
                    </button>
                  </>
                )}

                {tab === "project" && (
                  <>
                    <input
                      value={projTitle}
                      onChange={(e) => setProjTitle(e.target.value)}
                      placeholder="Project Title"
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-[#a5a6f6]"
                    />
                    <textarea
                      rows={3}
                      value={projDesc}
                      onChange={(e) => setProjDesc(e.target.value)}
                      placeholder="Short Description"
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-[#a5a6f6]"
                    />
                    <select
                      value={projCat}
                      onChange={(e) => setProjCat(e.target.value)}
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-[#a5a6f6]"
                    >
                      <option value="AI/ML">AI/ML</option>
                      <option value="LLMs & NLP">LLMs & NLP</option>
                    </select>
                    <input
                      value={projLive}
                      onChange={(e) => setProjLive(e.target.value)}
                      placeholder="Live Demo URL (optional)"
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-[#a5a6f6]"
                    />
                    <input
                      value={projGithub}
                      onChange={(e) => setProjGithub(e.target.value)}
                      placeholder="GitHub URL (optional)"
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-[#a5a6f6]"
                    />
                    <button
                      type="button"
                      onClick={handleAddProject}
                      disabled={loading || !password || !projTitle || !projDesc}
                      className="w-full rounded-xl bg-[#a5a6f6] py-2.5 text-sm font-semibold text-[#0b0b10] hover:bg-[#b8b9ff] disabled:opacity-50"
                    >
                      {loading ? "Saving..." : "Add Project"}
                    </button>
                  </>
                )}

                {tab === "certificate" && (
                  <>
                    <input
                      value={certTitle}
                      onChange={(e) => setCertTitle(e.target.value)}
                      placeholder="Certificate Title"
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-[#a5a6f6]"
                    />
                    <input
                      value={certIssuer}
                      onChange={(e) => setCertIssuer(e.target.value)}
                      placeholder="Issuer (e.g., AWS Academy)"
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-[#a5a6f6]"
                    />
                    <input
                      value={certDate}
                      onChange={(e) => setCertDate(e.target.value)}
                      placeholder="Issued Date (e.g., 03/29/2026)"
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-[#a5a6f6]"
                    />
                    <input
                      value={certUrl}
                      onChange={(e) => setCertUrl(e.target.value)}
                      placeholder="Verification URL (e.g., Credly link)"
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-[#a5a6f6]"
                    />
                    <div>
                      <label className="text-xs text-zinc-400">
                        Certificate File (PDF / Image)
                      </label>
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.webp"
                        onChange={(e) =>
                          setCertFile(e.target.files?.[0] || null)
                        }
                        className="mt-1 block w-full text-xs text-zinc-400 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-800 file:px-3 file:py-1.5 file:text-zinc-200"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddCert}
                      disabled={loading || !password || !certTitle}
                      className="w-full rounded-xl bg-[#a5a6f6] py-2.5 text-sm font-semibold text-[#0b0b10] hover:bg-[#b8b9ff] disabled:opacity-50"
                    >
                      {loading ? "Uploading..." : "Add Certificate"}
                    </button>
                  </>
                )}

                {status && (
                  <p className="text-center text-xs text-[#a5a6f6]">{status}</p>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}