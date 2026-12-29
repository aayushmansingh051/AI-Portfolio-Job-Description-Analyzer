import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Download,
  ExternalLink,
  GraduationCap,
  Mail,
  Phone,
  Send,
  X,
} from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { SiLeetcode } from "react-icons/si";
import { ChatWidget } from "./components/ChatWidget";
import { JdMatcher } from "./components/JdMatcher";
import { AdminUploadModal } from "./components/AdminUploadModal";
import { TechArsenal } from "./components/TechArsenal";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

interface Experience {
  company: string | null;
  role: string | null;
  duration: string | null;
  description: string | null;
  skills_used: string[];
}

interface ResumeData {
  name: string | null;
  email: string | null;
  phone: string | null;
  total_experience_years: number | null;
  skills: string[];
  experiences: Experience[];
  education: string[];
  projects: string[];
  certifications: string[];
}

interface CertificateAsset {
  url?: string;
  image?: string;
}

interface StoredProject {
  id?: string;
  title: string;
  description?: string;
  category?: string;
  github_url?: string;
  live_url?: string;
  tech_stack?: string[] | string;
}

interface StoredCertificate {
  id: string;
  title: string;
  issuer?: string;
  issued_date?: string;
  verify_url?: string;
  file_url?: string;
}

const PROJECT_LINKS: Record<string, { live?: string; github?: string }> = {
  "credit risk": {
    live: "https://credit-risk-predictor-9.onrender.com/",
    github: "https://github.com/aayushmansingh051/Credit-Risk-Predictor",
  },
  phishing: {
    live: "https://network-security-1-ss9k.onrender.com/",
    github: "https://github.com/aayushmansingh051/Network_Security",
  },
  "network security": {
    live: "https://network-security-1-ss9k.onrender.com/",
    github: "https://github.com/aayushmansingh051/Network_Security",
  },
  fwi: {
    live: "https://fwi-predictor-ktty.onrender.com/predictdata",
    github: "https://github.com/aayushmansingh051/FWI-Predictor",
  },
  "fire weather": {
    live: "https://fwi-predictor-ktty.onrender.com/predictdata",
    github: "https://github.com/aayushmansingh051/FWI-Predictor",
  },
  "student performance": {
    live: "https://ml-project-1-d4ml.onrender.com/",
    github: "https://github.com/aayushmansingh051/ML-Project",
  },
  "ml-project": {
    live: "https://ml-project-1-d4ml.onrender.com/",
    github: "https://github.com/aayushmansingh051/ML-Project",
  },
  "ml project": {
    live: "https://ml-project-1-d4ml.onrender.com/",
    github: "https://github.com/aayushmansingh051/ML-Project",
  },
};

// Ensure these files are placed inside: frontend/public/certificates/
const CERT_ASSETS: Record<string, CertificateAsset> = {
  adobe: {
    image: "/certificates/Adobe participation.pdf",
  },
  aws: {
    image:
      "/certificates/AWS_Academy_Graduate___Cloud_Foundations___Training_Badge_Badge20260618-32-p9octf.pdf",
    url: "https://www.credly.com/go/T4PbaNRL",
  },
  deloitte: {
    image: "/certificates/Deloitte_Forage_Simulation_Certificate.pdf",
  },
  tata: {
    image:
      "/certificates/Tata - GenAI Powered Data Analytics Forage Job Simulation_completion_certificate.pdf",
    url: "https://www.theforage.com/completion-certificates/ifobHAoMjQs9s6bKS/gMTdCXwDdLYoXZ3wG_ifobHAoMjQs9s6bKS_6b33f9bc2dc29fea33097bac_1798574988149_completion_certificate.pdf",
  },
  forage: {
    image:
      "/certificates/Tata - GenAI Powered Data Analytics Forage Job Simulation_completion_certificate.pdf",
  },
  dsa: {
    image: "/certificates/DSA-APNA COLLEGE (C++).pdf",
  },
  "apna college": {
    image: "/certificates/DSA-APNA COLLEGE (C++).pdf",
  },
  "machine learning": {
    image: "/certificates/ML certificate Aayushman.pdf",
  },
  ml: {
    image: "/certificates/ML certificate Aayushman.pdf",
  },
};

function findProjectLinks(text: string): { live?: string; github?: string } {
  const lower = text.toLowerCase();
  for (const [key, links] of Object.entries(PROJECT_LINKS)) {
    if (lower.includes(key)) return links;
  }
  const urlMatch = text.match(/https?:\/\/[^\s)]+/);
  return urlMatch ? { live: urlMatch[0] } : {};
}

function findCertAsset(text: string): CertificateAsset {
  const lower = text.toLowerCase();
  for (const [key, asset] of Object.entries(CERT_ASSETS)) {
    if (lower.includes(key)) return asset;
  }
  const urlMatch = text.match(/https?:\/\/[^\s)]+/);
  return urlMatch ? { url: urlMatch[0] } : {};
}

type ProjectFilter = "All" | "AI/ML" | "LLMs & NLP";

export default function App() {
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [storedProjects, setStoredProjects] = useState<StoredProject[]>([]);
  const [storedCerts, setStoredCerts] = useState<StoredCertificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>("All");

  const [selectedCert, setSelectedCert] = useState<{
    title: string;
    asset: CertificateAsset;
  } | null>(null);

  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMsg, setContactMsg] = useState("");
  const [sentNotice, setSentNotice] = useState(false);

  const fetchAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [resumeRes, projectsRes, certsRes] = await Promise.all([
        fetch(`${API_URL}/resume`),
        fetch(`${API_URL}/projects`),
        fetch(`${API_URL}/certificates`),
      ]);

      if (!resumeRes.ok) throw new Error("Failed to load resume data");
      setResume(await resumeRes.json());

      if (projectsRes.ok) {
        const projectsData = await projectsRes.json();
        setStoredProjects(Array.isArray(projectsData) ? projectsData : []);
      }

      if (certsRes.ok) {
        const certsData = await certsRes.json();
        setStoredCerts(Array.isArray(certsData) ? certsData : []);
      }
    } catch {
      setError(
        "Could not connect to the Portfolio AI backend. Make sure FastAPI is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const fullName = resume?.name || "Aayushman Singh";
  const nameParts = fullName.trim().split(" ");
  const firstName = nameParts[0] || "Aayushman";
  const lastName = nameParts.slice(1).join(" ") || "";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const firstNameSlug = firstName.toLowerCase().replace(/[^a-z0-9]/g, "");

  const classifyProject = (text: string): "AI/ML" | "LLMs & NLP" => {
    const lower = text.toLowerCase();
    if (
      lower.includes("llm") ||
      lower.includes("groq") ||
      lower.includes("gpt") ||
      lower.includes("nlp") ||
      lower.includes("resume") ||
      lower.includes("chatbot") ||
      lower.includes("rag")
    ) {
      return "LLMs & NLP";
    }
    return "AI/ML";
  };

  const resumeProjects = (resume?.projects || []).map((raw) => {
    const [firstPart, ...rest] = raw.split(":");
    let title = firstPart.trim();
    let description = rest.join(":").trim();

    if (rest.length === 0) {
      title = raw.trim();
      description = "";
    } else if (/^project\s*\d+$/i.test(title)) {
      title = description;
      description = "";
    }

    return {
      title,
      description,
      category: classifyProject(raw),
      links: findProjectLinks(raw),
    };
  });

  const dynamicProjects = storedProjects.map((proj) => {
    const combinedText = `${proj.title} ${proj.description || ""} ${proj.category || ""}`;
    const rawCat = proj.category?.toLowerCase() || "";
    const category: "AI/ML" | "LLMs & NLP" =
      rawCat.includes("llm") || rawCat.includes("nlp")
        ? "LLMs & NLP"
        : classifyProject(combinedText);

    return {
      title: proj.title,
      description: proj.description || "",
      category,
      links: {
        live: proj.live_url || undefined,
        github: proj.github_url || undefined,
      },
    };
  });

  const formattedProjects = [...resumeProjects, ...dynamicProjects].map(
    (proj, idx) => ({
      ...proj,
      id: idx + 1,
      indexLabel: String(idx + 1).padStart(2, "0"),
    })
  );

  const projectCount = formattedProjects.length;
  const skillCount = resume?.skills?.length || 0;

  const filteredProjects =
    projectFilter === "All"
      ? formattedProjects
      : formattedProjects.filter((p) => p.category === projectFilter);

  const rawCertifications = [
    ...(resume?.certifications || []).map((cert) => {
      const isAws = cert.toLowerCase().includes("aws");
      return {
        title: isAws
          ? "AWS Academy Graduate - Cloud Foundations - Training Badge"
          : cert,
        subtitle: isAws ? "20 hours · Issued on 03/29/2026" : undefined,
        asset: findCertAsset(cert),
        verifyLabel: isAws ? "Verify on Credly" : "Verify Certificate",
      };
    }),
    ...storedCerts.map((cert) => ({
      title: cert.title,
      subtitle: [
        cert.issuer,
        cert.issued_date && `Issued on ${cert.issued_date}`,
      ]
        .filter(Boolean)
        .join(" · "),
      asset: {
        url: cert.verify_url || undefined,
        image: cert.file_url
          ? cert.file_url.startsWith("http")
            ? cert.file_url
            : `${API_URL}${cert.file_url}`
          : undefined,
      },
      verifyLabel: "Verify Certificate",
    })),
  ];

  // Remove duplicate Tata GenAI / exact title duplicates
  const seenCertKeys = new Set<string>();
  const allCertifications = rawCertifications.filter((cert) => {
    const key = cert.title.toLowerCase().includes("genai powered data analytics")
      ? "tata-genai"
      : cert.title.trim().toLowerCase();
    if (seenCertKeys.has(key)) return false;
    seenCertKeys.add(key);
    return true;
  });

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMsg.trim()) {
      return;
    }
    const targetEmail = resume?.email || "aayushmansingh051@gmail.com";
    const subject = encodeURIComponent(
      `Portfolio Inquiry from ${contactName.trim()}`
    );
    const body = encodeURIComponent(
      `Name: ${contactName.trim()}\nEmail: ${contactEmail.trim()}\n\n${contactMsg.trim()}`
    );
    window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 4000);
  };

  return (
    <div className="min-h-screen bg-[#0b0b10] text-slate-100 selection:bg-[#a5a6f6]/30">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/60 bg-[#0b0b10]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-sm font-bold tracking-wide text-white"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#a5a6f6]/30 bg-[#a5a6f6]/10 font-mono text-xs font-bold text-[#a5a6f6]">
              {initials}
            </span>
            <span>{fullName}</span>
          </a>

          <nav className="hidden items-center gap-7 text-sm text-zinc-400 md:flex">
            <a href="#about" className="transition hover:text-white">
              About
            </a>
            <a href="#skills" className="transition hover:text-white">
              Skills
            </a>
            <a href="#projects" className="transition hover:text-white">
              Projects
            </a>
            <a href="#experience" className="transition hover:text-white">
              Experience
            </a>
            <a href="#education" className="transition hover:text-white">
              Education
            </a>
            <a href="#certifications" className="transition hover:text-white">
              Certifications
            </a>
            <a href="#contact" className="transition hover:text-white">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <AdminUploadModal onUpdated={fetchAllData} />
            <a
              href="#contact"
              className="rounded-full border border-[#a5a6f6]/50 bg-[#a5a6f6]/10 px-5 py-1.5 text-sm font-medium text-[#a5a6f6] transition hover:bg-[#a5a6f6]/20"
            >
              Hire Me
            </a>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-6xl space-y-28 px-6 pb-20">
        {error && (
          <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-300">
            {error}
          </div>
        )}

        {/* Centered Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex min-h-[calc(100vh-80px)] flex-col items-center justify-center py-16 text-center"
        >
          <div className="mb-8 inline-flex items-center rounded-full border border-zinc-700/80 bg-zinc-900/60 px-5 py-2 text-xs font-medium text-zinc-200 backdrop-blur-sm">
            {resume?.education?.[0] || "B.Tech CSE (AI & ML) · KIIT University"}
          </div>

          <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl md:text-8xl">
            <span className="text-white">{loading ? "Loading" : firstName}</span>
            {lastName && (
              <>
                {" "}
                <span className="text-[#a5a6f6]">{lastName}</span>
              </>
            )}
          </h1>

          <h2 className="mt-6 text-2xl font-semibold tracking-tight text-zinc-100 sm:text-3xl md:text-4xl">
            {resume?.experiences?.[0]?.role || "AI & ML Engineer"}
          </h2>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            I build end-to-end AI & ML systems — from optimized machine learning
            pipelines and LLM workflows to production-grade inference APIs.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-sm font-medium">
            <a
              href="#projects"
              className="inline-flex items-center justify-center rounded-xl bg-[#a5a6f6] px-7 py-3 text-[#0b0b10] transition hover:bg-[#b8b9ff]"
            >
              View Projects
            </a>

            <a
              href="https://drive.google.com/file/d/1GMHKeJ-zvraelh9Xt4AtJw9z8yEYyRWg/view?usp=sharing"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700/90 bg-zinc-900/50 px-6 py-3 text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-900"
            >
              <Download className="h-4 w-4" />
              Download Resume
            </a>

            <a
              href="#contact"
              className="inline-flex items-center justify-center rounded-xl border border-zinc-700/90 bg-zinc-900/50 px-7 py-3 text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-900"
            >
              Contact Me
            </a>
          </div>

          <div className="mt-10 flex items-center justify-center gap-4">
            <a
              href="https://github.com/aayushmansingh051"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-700/80 bg-zinc-900/40 text-zinc-300 transition hover:border-[#a5a6f6] hover:text-[#a5a6f6]"
            >
              <FaGithub className="h-4 w-4" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-700/80 bg-zinc-900/40 text-zinc-300 transition hover:border-[#a5a6f6] hover:text-[#a5a6f6]"
            >
              <FaLinkedinIn className="h-4 w-4" />
            </a>
            <a
              href="https://leetcode.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LeetCode"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-700/80 bg-zinc-900/40 text-zinc-300 transition hover:border-[#a5a6f6] hover:text-[#a5a6f6]"
            >
              <SiLeetcode className="h-4 w-4" />
            </a>
          </div>
        </motion.section>

        {/* About Section */}
        <section
          id="about"
          className="grid scroll-mt-24 items-center gap-12 lg:grid-cols-12"
        >
          <div className="space-y-6 lg:col-span-7">
            <p className="font-mono text-xs tracking-widest text-[#a5a6f6] uppercase">
              // About Me
            </p>
            <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Who I <span className="text-[#a5a6f6] italic">Am</span>
            </h2>

            <p className="max-w-xl text-base leading-relaxed text-zinc-300">
              {loading
                ? "Loading profile from resume..."
                : `I'm ${fullName}${
                    resume?.education?.[0] ? ` (${resume.education[0]})` : ""
                  }, focused on machine learning, deep learning, and LLM-powered AI systems.`}
            </p>
            <p className="max-w-xl text-sm leading-relaxed text-zinc-400">
              From predictive ML models and evaluation pipelines to resume–JD
              alignment analyzers, I focus on turning data and models into
              reliable, production-ready tools.
            </p>

            <div className="grid max-w-md grid-cols-2 gap-4 pt-2">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                <p className="text-2xl font-bold text-white">
                  {projectCount > 0 ? projectCount : "—"}
                </p>
                <p className="mt-1 text-xs text-zinc-400">Total Projects</p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                <p className="text-2xl font-bold text-white">
                  {skillCount > 0 ? skillCount : "—"}
                </p>
                <p className="mt-1 text-xs text-zinc-400">Resume Skills</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#a5a6f6]/30 bg-zinc-950/90 p-6 shadow-[0_0_50px_-15px_rgba(165,166,246,0.2)]">
              <div className="mb-4 flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                <span className="ml-2 font-mono text-[11px] text-zinc-500">
                  status.ts
                </span>
              </div>
              <pre className="overflow-x-auto font-mono text-xs leading-6 text-zinc-300">
                <code>
                  <span className="text-zinc-500">{"> "}</span>
                  <span className="text-[#a5a6f6]">
                    {firstNameSlug}.getCurrentStatus()
                  </span>
                  {"\n{\n"}
                  {"  "}
                  <span className="text-zinc-400">role:</span>{" "}
                  <span className="text-emerald-400">
                    "{resume?.experiences?.[0]?.role || "AI & ML Engineer"}"
                  </span>
                  {",\n  "}
                  <span className="text-zinc-400">education:</span>{" "}
                  <span className="text-emerald-400">
                    "{resume?.education?.[0] || "KIIT University"}"
                  </span>
                  {",\n  "}
                  <span className="text-zinc-400">focus:</span>{" "}
                  <span className="text-[#a5a6f6]">
                    ["Machine Learning", "LLMs", "Python"]
                  </span>
                  {",\n  "}
                  <span className="text-zinc-400">status:</span>{" "}
                  <span className="text-emerald-400">"Open to work"</span>
                  {"\n}\n"}
                  <span className="inline-block h-4 w-2 animate-pulse bg-[#a5a6f6] align-middle" />
                </code>
              </pre>
            </div>
          </div>
        </section>

        {/* Technical Arsenal */}
        <TechArsenal />

        {/* Featured Projects Section */}
        {formattedProjects.length > 0 && (
          <section id="projects" className="scroll-mt-24 space-y-8">
            <div className="space-y-2">
              <p className="font-mono text-xs tracking-widest text-[#a5a6f6] uppercase">
                // My Work
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Featured Projects
              </h2>
              <p className="max-w-xl text-sm text-zinc-400">
                End-to-end AI/ML systems I have built — from model training and
                evaluation to deployed inference APIs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {(["All", "AI/ML", "LLMs & NLP"] as ProjectFilter[]).map(
                (tab) => {
                  const active = projectFilter === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setProjectFilter(tab)}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                        active
                          ? "bg-[#a5a6f6] text-[#0b0b10]"
                          : "border border-zinc-700/80 bg-zinc-900/50 text-zinc-300 hover:border-[#a5a6f6]/50 hover:text-white"
                      }`}
                    >
                      {tab}
                    </button>
                  );
                }
              )}
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((proj) => (
                <div
                  key={proj.id}
                  className="group flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-5 transition hover:border-[#a5a6f6]/40"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#a5a6f6]/30 bg-[#a5a6f6]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wide text-[#a5a6f6] uppercase">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#a5a6f6]" />
                        {proj.category}
                      </span>
                      <span className="font-mono text-xs text-zinc-600">
                        {proj.indexLabel}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-base font-bold text-white transition group-hover:text-[#a5a6f6]">
                        {proj.title}
                      </h3>
                      {proj.description && (
                        <p className="line-clamp-4 text-xs leading-relaxed text-zinc-400">
                          {proj.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-zinc-800/80 pt-4">
                    <div className="flex items-center gap-2">
                      {proj.links.github && (
                        <a
                          href={proj.links.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="GitHub repository"
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-700/70 bg-zinc-900 text-zinc-400 transition hover:border-[#a5a6f6] hover:text-[#a5a6f6]"
                        >
                          <FaGithub className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {proj.links.live && (
                        <a
                          href={proj.links.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Open Live Demo"
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-700/70 bg-zinc-900 text-zinc-400 transition hover:border-[#a5a6f6] hover:text-[#a5a6f6]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>

                    {proj.links.live ? (
                      <a
                        href={proj.links.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#a5a6f6] transition hover:text-white"
                      >
                        Live Demo
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ) : proj.links.github ? (
                      <a
                        href={proj.links.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#a5a6f6] transition hover:text-white"
                      >
                        Source Code
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="text-xs text-zinc-500">No link</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Experience Timeline */}
        {resume?.experiences && resume.experiences.length > 0 && (
          <section id="experience" className="scroll-mt-24 space-y-8">
            <div className="space-y-2">
              <p className="font-mono text-xs tracking-widest text-[#a5a6f6] uppercase">
                // Where I&apos;ve Worked
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Experience
              </h2>
            </div>

            <div className="relative space-y-6 border-l border-[#a5a6f6]/30 pl-7">
              {resume.experiences.map((exp, idx) => (
                <div key={idx} className="relative">
                  <span className="absolute -left-[33px] top-6 h-2.5 w-2.5 rounded-full bg-[#a5a6f6]" />
                  <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6 transition hover:border-[#a5a6f6]/30">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#a5a6f6]/20 bg-[#a5a6f6]/10 text-[#a5a6f6]">
                          <Briefcase className="h-4 w-4" />
                        </span>
                        <div>
                          <h3 className="text-lg font-bold text-white">
                            {exp.role || "Role"}
                          </h3>
                          <p className="text-sm font-medium text-[#a5a6f6]">
                            {exp.company || "Company"}
                          </p>
                          {exp.duration && (
                            <p className="mt-1 font-mono text-xs text-zinc-500">
                              {exp.duration}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    {exp.description && (
                      <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                        {exp.description}
                      </p>
                    )}
                    {exp.skills_used?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {exp.skills_used.map((s, i) => (
                          <span
                            key={i}
                            className="rounded-lg border border-zinc-700/70 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-300"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education Grid */}
        {resume?.education && resume.education.length > 0 && (
          <section id="education" className="scroll-mt-24 space-y-6">
            <div className="space-y-1">
              <p className="font-mono text-xs tracking-widest text-[#a5a6f6] uppercase">
                // Academic Background
              </p>
              <h2 className="text-3xl font-bold text-white">Education</h2>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {resume.education.map((edu, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6 transition hover:border-[#a5a6f6]/30"
                >
                  <div className="space-y-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#a5a6f6]/20 bg-[#a5a6f6]/10 text-[#a5a6f6]">
                      <GraduationCap className="h-4 w-4" />
                    </div>
                    <p className="pt-2 text-sm font-semibold leading-snug text-white">
                      {edu}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certifications Section */}
        {allCertifications.length > 0 && (
          <section id="certifications" className="scroll-mt-24 space-y-6">
            <div className="space-y-1">
              <p className="font-mono text-xs tracking-widest text-[#a5a6f6] uppercase">
                // Credentials
              </p>
              <h2 className="text-3xl font-bold text-white">Certifications</h2>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {allCertifications.map((cert, idx) => (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6 transition hover:border-[#a5a6f6]/30"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#a5a6f6]/20 bg-[#a5a6f6]/10 text-[#a5a6f6]">
                      <Award className="h-4 w-4" />
                    </div>
                    <span className="rounded-full bg-[#a5a6f6] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0b0b10]">
                      Verified
                    </span>
                  </div>
                  <p className="mt-4 text-sm font-semibold text-white">
                    {cert.title}
                  </p>
                  {cert.subtitle && (
                    <p className="mt-1 font-mono text-[11px] text-zinc-400">
                      {cert.subtitle}
                    </p>
                  )}
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedCert({
                          title: cert.title,
                          asset: cert.asset,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#a5a6f6]/40 bg-[#a5a6f6]/10 px-3 py-1.5 text-xs font-medium text-[#a5a6f6] transition hover:bg-[#a5a6f6]/20 hover:text-white"
                    >
                      View Certificate
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>

                    {cert.asset.url && (
                      <a
                        href={cert.asset.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-[#a5a6f6] hover:text-white"
                      >
                        {cert.verifyLabel}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}

                    {cert.asset.image && (
                      <a
                        href={encodeURI(cert.asset.image)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-[#a5a6f6] hover:text-white"
                      >
                        Open in New Tab
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* JD Matcher */}
        <div id="jd-match" className="scroll-mt-24">
          <JdMatcher />
        </div>

        {/* Contact Section */}
        <section id="contact" className="scroll-mt-24 space-y-6">
          <div className="space-y-2">
            <p className="font-mono text-xs tracking-widest text-[#a5a6f6] uppercase">
              // Let&apos;s Build Something
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Let&apos;s Build Something
            </h2>
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <p className="text-sm leading-relaxed text-zinc-400">
                Open to internship opportunities in AI/ML engineering, machine
                learning, and LLM application roles. Feel free to reach out
                anytime.
              </p>

              <div className="space-y-3.5 text-sm">
                <a
                  href={`mailto:${resume?.email || "aayushmansingh051@gmail.com"}`}
                  className="flex items-center gap-3 text-zinc-300 transition hover:text-[#a5a6f6]"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-[#a5a6f6]">
                    <Mail className="h-4 w-4" />
                  </span>
                  {resume?.email || "aayushmansingh051@gmail.com"}
                </a>
                <div className="flex items-center gap-3 text-zinc-300">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-[#a5a6f6]">
                    <Phone className="h-4 w-4" />
                  </span>
                  {resume?.phone || "+91-7224991251"}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleContactSubmit}
                className="space-y-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-6"
              >
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#a5a6f6] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Your Email"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#a5a6f6] focus:outline-none"
                />
                <textarea
                  rows={4}
                  required
                  value={contactMsg}
                  onChange={(e) => setContactMsg(e.target.value)}
                  placeholder="Your Message"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#a5a6f6] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#a5a6f6] px-5 py-3 text-sm font-semibold text-[#0b0b10] transition hover:bg-[#b8b9ff]"
                >
                  <Send className="h-4 w-4" />
                  Send Message
                </button>
                {sentNotice && (
                  <p className="text-center text-xs text-emerald-400">
                    Opening your email client with the drafted message.
                  </p>
                )}
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* Certificate Viewer Modal */}
      {selectedCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedCert(null)}
        >
          <div
            className="relative w-full max-w-2xl rounded-2xl border border-zinc-800 bg-[#0b0b10] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] tracking-widest text-[#a5a6f6] uppercase">
                  Certificate Preview
                </p>
                <h3 className="mt-1 text-lg font-bold text-white">
                  {selectedCert.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className="rounded-lg border border-zinc-800 p-1.5 text-zinc-400 transition hover:border-[#a5a6f6] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedCert.asset.image ? (
              selectedCert.asset.image.toLowerCase().endsWith(".pdf") ? (
                <iframe
                  src={encodeURI(selectedCert.asset.image)}
                  title={selectedCert.title}
                  className="h-[460px] w-full rounded-xl border border-zinc-800 bg-zinc-950"
                />
              ) : (
                <img
                  src={encodeURI(selectedCert.asset.image)}
                  alt={selectedCert.title}
                  className="max-h-[460px] w-full rounded-xl border border-zinc-800 bg-zinc-950 object-contain"
                />
              )
            ) : (
              <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-950 p-8 text-center text-sm text-zinc-400">
                <Award className="mx-auto mb-3 h-8 w-8 text-[#a5a6f6]" />
                <p className="font-medium text-zinc-200">
                  No certificate file linked yet.
                </p>
              </div>
            )}

            <div className="mt-5 flex justify-end gap-3">
              {selectedCert.asset.url && (
                <a
                  href={selectedCert.asset.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-200 transition hover:border-[#a5a6f6] hover:text-white"
                >
                  Verify Certificate
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {selectedCert.asset.image && (
                <a
                  href={encodeURI(selectedCert.asset.image)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#a5a6f6] px-4 py-2 text-xs font-semibold text-[#0b0b10] transition hover:bg-[#b8b9ff]"
                >
                  Open in New Tab
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className="rounded-xl border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ChatWidget />
    </div>
  );
}