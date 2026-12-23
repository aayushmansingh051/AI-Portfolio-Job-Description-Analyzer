import type { ReactNode } from "react";
import {
  SiC,
  SiCplusplus,
  SiFastapi,
  SiFramer,
  SiGit,
  SiJavascript,
  SiNumpy,
  SiPandas,
  SiPydantic,
  SiPython,
  SiReact,
  SiScikitlearn,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
  SiVite,
} from "react-icons/si";
import { FaAws, FaDatabase, FaServer } from "react-icons/fa";
import { Cpu, KeyRound, Network } from "lucide-react";

interface TechItem {
  name: string;
  icon: ReactNode;
}

interface ArsenalLayer {
  index: string;
  title: string;
  description: string;
  items: TechItem[];
}

const ARSENAL: ArsenalLayer[] = [
  {
    index: "01",
    title: "Languages",
    description:
      "The languages I write every day — Python for AI and backend systems, TypeScript for products, C/C++ for algorithms.",
    items: [
      { name: "Python", icon: <SiPython className="text-[#3776AB]" /> },
      { name: "TypeScript", icon: <SiTypescript className="text-[#3178C6]" /> },
      { name: "JavaScript", icon: <SiJavascript className="text-[#F7DF1E]" /> },
      { name: "C++", icon: <SiCplusplus className="text-[#00599C]" /> },
      { name: "C", icon: <SiC className="text-[#A8B9CC]" /> },
    ],
  },
  {
    index: "02",
    title: "AI / Data",
    description:
      "The modelling and LLM stack behind my AI apps — from XGBoost forecasting to Groq-powered resume evaluation.",
    items: [
      { name: "Groq API", icon: <Cpu className="h-3.5 w-3.5 text-orange-400" /> },
      { name: "XGBoost", icon: <Network className="h-3.5 w-3.5 text-sky-400" /> },
      { name: "scikit-learn", icon: <SiScikitlearn className="text-[#F7931E]" /> },
      { name: "Pandas", icon: <SiPandas className="text-[#a78bfa]" /> },
      { name: "NumPy", icon: <SiNumpy className="text-[#4DABCF]" /> },
      { name: "Pydantic", icon: <SiPydantic className="text-[#E92063]" /> },
    ],
  },
  {
    index: "03",
    title: "Backend & Cloud",
    description:
      "APIs, validation, and cloud workflows engineered to stay fast and reliable under real traffic.",
    items: [
      { name: "FastAPI", icon: <SiFastapi className="text-[#009688]" /> },
      { name: "REST APIs", icon: <FaServer className="text-orange-400" /> },
      { name: "AWS Toolkit", icon: <FaAws className="text-[#FF9900]" /> },
      { name: "JWT / Auth", icon: <KeyRound className="h-3.5 w-3.5 text-rose-400" /> },
      { name: "SQL / Data", icon: <FaDatabase className="text-sky-300" /> },
      { name: "Git", icon: <SiGit className="text-[#F05032]" /> },
      { name: "Vercel", icon: <SiVercel className="text-white" /> },
    ],
  },
  {
    index: "04",
    title: "Frontend",
    description:
      "Interfaces built with React 19 and TypeScript, wired to live APIs and shipped with a fast toolchain.",
    items: [
      { name: "React 19", icon: <SiReact className="text-[#61DAFB]" /> },
      { name: "Tailwind CSS", icon: <SiTailwindcss className="text-[#38BDF8]" /> },
      { name: "Framer Motion", icon: <SiFramer className="text-pink-400" /> },
      { name: "Vite", icon: <SiVite className="text-[#646CFF]" /> },
    ],
  },
];

export function TechArsenal() {
  return (
    <section id="skills" className="space-y-8 scroll-mt-24">
      <div className="space-y-2">
        <p className="font-mono text-xs tracking-widest text-sky-400 uppercase">
          // Technical Arsenal
        </p>
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Technical Arsenal
        </h2>
        <p className="max-w-xl text-sm text-slate-400">
          Four layers of the stack I build with — from the languages I model in
          to the tools that ship the result.
        </p>
      </div>

      <div className="space-y-5">
        {ARSENAL.map((layer) => (
          <div
            key={layer.index}
            className="grid gap-6 rounded-2xl border border-slate-800/80 bg-[#0b1120]/80 p-6 backdrop-blur-sm transition hover:border-sky-500/30 md:grid-cols-12 md:p-8"
          >
            {/* Left info column */}
            <div className="flex flex-col justify-between gap-4 border-slate-800/80 md:col-span-4 md:border-r md:pr-6">
              <div className="space-y-2">
                <p className="font-mono text-xs text-sky-400">
                  {layer.index} <span className="text-slate-600">/ 04</span>
                </p>
                <h3 className="text-2xl font-bold text-white">{layer.title}</h3>
                <p className="text-sm leading-relaxed text-slate-400">
                  {layer.description}
                </p>
              </div>
              <p className="font-mono text-[11px] tracking-wider text-slate-500 uppercase">
                {layer.items.length} Technologies
              </p>
            </div>

            {/* Right tech badges column */}
            <div className="flex flex-wrap content-center gap-3 md:col-span-8 md:pl-2">
              {layer.items.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-700/70 bg-slate-900/80 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-sky-500/50 hover:bg-slate-800/80"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-950/90 text-base">
                    {item.icon}
                  </span>
                  {item.name}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}