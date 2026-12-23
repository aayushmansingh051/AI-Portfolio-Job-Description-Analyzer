import { useState } from "react";
import { Sparkles, CheckCircle2, AlertCircle } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export function JdMatcher() {
  const [jdText, setJdText] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleMatch = async () => {
    if (!jdText.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("jd_text", jdText);

      const res = await fetch(`${API_URL}/match-jd`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Failed to analyze job description");
      }

      const data = await res.json();
      setResult(
        typeof data === "string"
          ? data
          : data.analysis || data.result || JSON.stringify(data, null, 2)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not analyze the job description."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-5">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-indigo-400" />
        <h2 className="text-2xl font-semibold text-white">
          Job Description Matcher
        </h2>
      </div>
      <p className="text-sm text-zinc-400">
        Paste a job description below to see how well my resume aligns with the
        role.
      </p>

      <textarea
        value={jdText}
        onChange={(e) => setJdText(e.target.value)}
        placeholder="Paste the job description here..."
        rows={6}
        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-500 focus:outline-none"
      />

      <button
        onClick={handleMatch}
        disabled={loading || !jdText.trim()}
        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
      >
        {loading ? "Analyzing..." : "Analyze Match"}
      </button>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="space-y-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-zinc-200">
          <div className="flex items-center gap-2 font-medium text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Match Analysis
          </div>
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-zinc-200">
            {result}
          </pre>
        </div>
      )}
    </section>
  );
}