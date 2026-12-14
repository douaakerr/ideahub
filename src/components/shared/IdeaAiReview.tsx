"use client";

import { useState, type ReactNode } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  Lightbulb,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";

type Analysis = {
  summary: string;
  quality: { level: "GOOD" | "MEDIUM" | "POOR"; score: number; reasoning: string };
  originality: {
    level: "HIGH" | "MODERATE" | "LOW" | "UNCERTAIN";
    reasoning: string;
    similarIdeas: { ideaId: string; similarityScore: number; reason: string }[];
  };
  feasibility: {
    level: "HIGH" | "MODERATE" | "LOW" | "UNCERTAIN";
    score: number;
    reasoning: string;
    risks: string[];
    requirements: string[];
  };
  clarity: { score: number; feedback: string; missingDetails: string[] };
  value: { score: number; expectedImpact: string };
  recommendation: "PROCEED" | "IMPROVE" | "REVIEW_CAREFULLY";
};

type Comparison = {
  searchedIdeas: number;
  totalIdeas: number;
  candidates: { id: string; title: string; category: string; status: string }[];
};

const metrics = [
  { key: "quality", label: "Quality", color: "#16A34A", light: "bg-green-500", icon: <Sparkles className="h-4 w-4" /> },
  { key: "feasibility", label: "Feasibility", color: "#0D9488", light: "bg-teal-500", icon: <ShieldCheck className="h-4 w-4" /> },
  { key: "clarity", label: "Clarity", color: "#D97706", light: "bg-amber-500", icon: <Lightbulb className="h-4 w-4" /> },
  { key: "value", label: "Expected value", color: "#8B5CF6", light: "bg-violet-500", icon: <ArrowUpRight className="h-4 w-4" /> },
] as const;

const levelLabel: Record<string, string> = {
  GOOD: "Good",
  MEDIUM: "Medium",
  POOR: "Poor",
  HIGH: "High",
  MODERATE: "Moderate",
  LOW: "Low",
  UNCERTAIN: "Uncertain",
};

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
}

function scoreTone(value: number) {
  if (value >= 75) return "text-success";
  if (value >= 50) return "text-warning";
  return "text-error";
}

function scoreBar(value: number) {
  if (value >= 75) return "bg-green-500";
  if (value >= 50) return "bg-amber-500";
  return "bg-rose-500";
}

function ScoreBar({ value, color }: { value: number; color?: string }) {
  const safeValue = clampScore(value);
  return (
    <div
      className="h-2.5 overflow-hidden rounded-full bg-border/70"
      role="progressbar"
      aria-label="Score"
      aria-valuenow={safeValue}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-all duration-700 ${color ?? scoreBar(safeValue)}`}
        style={{ width: safeValue + "%" }}
      />
    </div>
  );
}

function ScoreRing({ value, color, label }: { value: number; color: string; label: string }) {
  const score = clampScore(value);
  const circumference = 2 * Math.PI * 38;
  return (
    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" role="img" aria-label={label + ": " + score + " out of 100"}>
        <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="9" className="text-border/70" />
        <circle
          cx="50"
          cy="50"
          r="38"
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
          className="transition-all duration-1000"
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-2xl font-bold tracking-tight text-primary">{score}</p>
        <p className="text-[10px] text-muted">/ 100</p>
      </div>
    </div>
  );
}

function RadarChart({ values }: { values: number[] }) {
  const center = 150;
  const radius = 92;
  const angles = values.map((_, index) => (-Math.PI / 2) + (index * 2 * Math.PI) / values.length);
  const point = (angle: number, scale: number) =>
    (center + Math.cos(angle) * radius * scale).toFixed(1) + "," +
    (center + Math.sin(angle) * radius * scale).toFixed(1);
  const dataPoints = values.map((value, index) => point(angles[index], clampScore(value) / 100)).join(" ");
  const labels = [
    { x: 150, y: 20, text: "Quality" },
    { x: 270, y: 155, text: "Feasibility" },
    { x: 150, y: 286, text: "Clarity" },
    { x: 30, y: 155, text: "Value" },
  ];

  return (
    <div className="flex items-center justify-center">
      <svg viewBox="0 0 300 300" className="w-full max-w-[320px]" role="img" aria-label="Radar chart comparing quality, feasibility, clarity and expected value">
        {[0.25, 0.5, 0.75, 1].map((scale) => (
          <polygon
            key={scale}
            points={angles.map((angle) => point(angle, scale)).join(" ")}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            className="text-border"
          />
        ))}
        {angles.map((angle, index) => (
          <line key={index} x1={center} y1={center} x2={center + Math.cos(angle) * radius} y2={center + Math.sin(angle) * radius} stroke="currentColor" strokeWidth="1" className="text-border" />
        ))}
        <polygon points={dataPoints} fill="#6366F1" fillOpacity="0.16" stroke="#6366F1" strokeWidth="2.5" strokeLinejoin="round" />
        {values.map((value, index) => (
          <circle key={index} cx={center + Math.cos(angles[index]) * radius * clampScore(value) / 100} cy={center + Math.sin(angles[index]) * radius * clampScore(value) / 100} r="4.5" fill={metrics[index].color} stroke="white" strokeWidth="1.5" />
        ))}
        {labels.map((label) => (
          <text key={label.text} x={label.x} y={label.y} textAnchor="middle" fontSize="10" fontWeight="600" fill="currentColor" className="text-muted">{label.text}</text>
        ))}
      </svg>
    </div>
  );
}

function MetricCard({
  title,
  score,
  description,
  icon,
  color,
}: {
  title: string;
  score: number;
  description: string;
  icon: ReactNode;
  color: string;
}) {
  return (
    <div className="group rounded-2xl border border-border bg-surface p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-muted">{title}</span>
        <span className="rounded-lg p-2" style={{ color, backgroundColor: color + "18" }}>{icon}</span>
      </div>
      <div className="mt-3 flex items-end gap-1">
        <span className={`text-3xl font-bold tracking-tight ${scoreTone(score)}`}>{clampScore(score)}</span>
        <span className="mb-1 text-xs text-muted">/100</span>
      </div>
      <div className="mt-3"><ScoreBar value={score} color={metrics.find((metric) => metric.label === title)?.light} /></div>
      <p className="mt-3 line-clamp-3 text-xs leading-5 text-muted">{description}</p>
    </div>
  );
}

function Detail({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
      <h4 className="text-sm font-semibold text-primary">{title}</h4>
      <div className="mt-2 text-sm leading-6 text-muted">{children}</div>
    </div>
  );
}

function recommendationStyle(recommendation: Analysis["recommendation"]) {
  if (recommendation === "PROCEED") {
    return {
      label: "Proceed",
      description: "The idea looks promising and can move to the next review stage.",
      className: "border-green-500/25 bg-green-500/10 text-green-700 dark:text-green-400",
      icon: <CheckCircle2 className="h-5 w-5" />,
    };
  }
  if (recommendation === "IMPROVE") {
    return {
      label: "Improve",
      description: "The idea has potential, but some parts should be strengthened first.",
      className: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400",
      icon: <TrendingUp className="h-5 w-5" />,
    };
  }
  return {
    label: "Review carefully",
    description: "Some concerns need administrator attention before making a decision.",
    className: "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-400",
    icon: <AlertTriangle className="h-5 w-5" />,
  };
}

function OriginalityBadge({ level }: { level: Analysis["originality"]["level"] }) {
  const styles: Record<Analysis["originality"]["level"], string> = {
    HIGH: "border-green-500/25 bg-green-500/10 text-green-700 dark:text-green-400",
    MODERATE: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400",
    LOW: "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-400",
    UNCERTAIN: "border-border bg-surface text-muted",
  };
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${styles[level]}`}>
      {levelLabel[level]}
    </span>
  );
}

export function IdeaAiReview({ ideaId }: { ideaId: string }) {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [comparison, setComparison] = useState<Comparison | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runAnalysis() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/ideas/" + ideaId + "/analyze", { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not analyze this idea.");
      setAnalysis(data.analysis);
      setComparison(data.comparison);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not analyze this idea.");
    } finally {
      setBusy(false);
    }
  }

  const recommendation = analysis ? recommendationStyle(analysis.recommendation) : null;
  const scoreValues = analysis
    ? [analysis.quality.score, analysis.feasibility.score, analysis.clarity.score, analysis.value.score]
    : [];
  const overallScore = scoreValues.length
    ? Math.round(scoreValues.reduce((total, score) => total + clampScore(score), 0) / scoreValues.length)
    : 0;

  return (
    <section className="mt-4 border-t border-border pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Sparkles className="h-4 w-4" /> AI idea review
          </h3>
          <p className="mt-1 text-xs text-muted">Get an AI assessment before making your moderation decision.</p>
        </div>
        <button type="button" onClick={runAnalysis} disabled={busy} className="btn-secondary">
          {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {busy ? "Analyzing..." : analysis ? "Analyze again" : "Analyze with AI"}
        </button>
      </div>

      {error && (
        <div className="mt-3 flex items-start gap-2 rounded-md border border-error/30 bg-error/5 p-3 text-sm text-error">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span>{error}</span>
        </div>
      )}

      {analysis && recommendation && (
        <div className="mt-5 space-y-5">
          <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-muted" />
                <span className="text-sm font-semibold text-primary">Idea intelligence overview</span>
              </div>
              <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400">AI-generated assessment</span>
            </div>
            <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(220px,0.8fr)] lg:items-center">
              <div>
                <div className={`inline-flex items-center gap-3 rounded-xl border px-4 py-3 ${recommendation.className}`}>
                  {recommendation.icon}
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest opacity-75">Recommendation</p>
                    <p className="text-lg font-bold">{recommendation.label}</p>
                  </div>
                </div>
                <p className="mt-4 max-w-2xl text-sm leading-6 text-foreground">{analysis.summary}</p>
                <p className="mt-3 text-xs text-muted">Advisory only. The administrator makes the final decision.</p>
              </div>
              <div className="flex items-center justify-center gap-4 rounded-xl bg-background/70 p-4">
                <ScoreRing value={overallScore} color="#6366F1" label="Overall score" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">Overall score</p>
                  <p className="mt-1 text-sm font-semibold text-primary">{overallScore >= 75 ? "Strong profile" : overallScore >= 50 ? "Needs refinement" : "Needs attention"}</p>
                  <p className="mt-1 max-w-[150px] text-xs leading-5 text-muted">Average across the four evaluation dimensions.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard title="Quality" score={analysis.quality.score} description={levelLabel[analysis.quality.level] + " · " + analysis.quality.reasoning} icon={<Sparkles className="h-4 w-4" />} color="#16A34A" />
            <MetricCard title="Feasibility" score={analysis.feasibility.score} description={levelLabel[analysis.feasibility.level] + " · " + analysis.feasibility.reasoning} icon={<ShieldCheck className="h-4 w-4" />} color="#0D9488" />
            <MetricCard title="Clarity" score={analysis.clarity.score} description={analysis.clarity.feedback} icon={<Lightbulb className="h-4 w-4" />} color="#D97706" />
            <MetricCard title="Expected value" score={analysis.value.score} description={analysis.value.expectedImpact} icon={<ArrowUpRight className="h-4 w-4" />} color="#8B5CF6" />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-primary"><Target className="h-4 w-4" /> Performance radar</h4>
                  <p className="mt-1 text-xs text-muted">Compare the four dimensions at a glance.</p>
                </div>
              </div>
              <RadarChart values={scoreValues} />
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
                {metrics.map((metric) => (
                  <span key={metric.key} className="inline-flex items-center gap-1.5 text-xs text-muted">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: metric.color }} />{metric.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
              <h4 className="text-sm font-semibold text-primary">Originality & database check</h4>
              <div className="mt-4 flex items-center gap-4 rounded-xl bg-background/70 p-4">
                <ScoreRing
                  value={analysis.originality.level === "HIGH" ? 90 : analysis.originality.level === "MODERATE" ? 65 : analysis.originality.level === "LOW" ? 30 : 0}
                  color={analysis.originality.level === "HIGH" ? "#16A34A" : analysis.originality.level === "MODERATE" ? "#D97706" : analysis.originality.level === "LOW" ? "#E11D48" : "#94A3B8"}
                  label="Originality indicator"
                />
                <div className="min-w-0">
                  <p className="text-xs text-muted">Originality assessment</p>
                  <div className="mt-1"><OriginalityBadge level={analysis.originality.level} /></div>
                  <p className="mt-2 text-xs leading-5 text-muted">{analysis.originality.reasoning}</p>
                </div>
              </div>
              <div className="mt-4 rounded-xl border border-border p-4">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted">Submissions scanned</p>
                    <p className="mt-1 text-2xl font-bold text-primary">{comparison?.searchedIdeas ?? 0}<span className="ml-1 text-sm font-normal text-muted">/ {comparison?.totalIdeas ?? 0}</span></p>
                  </div>
                  <span className="rounded-lg bg-teal-500/10 px-2.5 py-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400">Database scan</span>
                </div>
                <div className="mt-3"><ScoreBar value={comparison?.totalIdeas ? (comparison.searchedIdeas / comparison.totalIdeas) * 100 : 0} color="bg-teal-500" /></div>
                <p className="mt-3 text-xs leading-5 text-muted">Up to 8 relevant candidates were selected for AI comparison. This search does not prove that an idea is unique.</p>
              </div>
            </div>
          </div>

          {(analysis.feasibility.risks.length > 0 || analysis.feasibility.requirements.length > 0 || analysis.clarity.missingDetails.length > 0) && (
            <div className="grid gap-3 md:grid-cols-2">
              {analysis.feasibility.risks.length > 0 && <Detail title="Potential risks"><ul className="list-disc space-y-1 pl-4 marker:text-rose-500">{analysis.feasibility.risks.map((item, index) => <li key={index}>{item}</li>)}</ul></Detail>}
              {analysis.feasibility.requirements.length > 0 && <Detail title="Likely requirements"><ul className="list-disc space-y-1 pl-4 marker:text-green-500">{analysis.feasibility.requirements.map((item, index) => <li key={index}>{item}</li>)}</ul></Detail>}
              {analysis.clarity.missingDetails.length > 0 && <Detail title="Details to clarify"><ul className="list-disc space-y-1 pl-4 marker:text-amber-500">{analysis.clarity.missingDetails.map((item, index) => <li key={index}>{item}</li>)}</ul></Detail>}
            </div>
          )}

          <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-primary"><CheckCircle2 className="h-4 w-4 text-green-600" /> Similar submissions</h4>
            <p className="mt-1 text-xs text-muted">The AI compared the idea with the most relevant candidates found by the initial text search.</p>
            {analysis.originality.similarIdeas.length > 0 ? (
              <div className="mt-4 space-y-3">
                {analysis.originality.similarIdeas.map((item) => {
                  const candidate = comparison?.candidates.find((idea) => idea.id === item.ideaId);
                  if (!candidate) return null;
                  const matchColor = item.similarityScore >= 75 ? "bg-rose-500" : item.similarityScore >= 50 ? "bg-amber-500" : "bg-teal-500";
                  return (
                    <div key={item.ideaId} className="rounded-xl border border-border bg-background/60 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-primary">{candidate.title}</span>
                        <span className="rounded-full bg-indigo-500/10 px-2.5 py-1 text-xs font-bold text-indigo-600 dark:text-indigo-400">{item.similarityScore}% match</span>
                      </div>
                      <div className="mt-3"><ScoreBar value={item.similarityScore} color={matchColor} /></div>
                      <p className="mt-2 text-xs text-muted">{candidate.category} · {candidate.status}</p>
                      <p className="mt-2 text-sm leading-5 text-muted">{item.reason}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-3 rounded-xl bg-background/70 p-4 text-sm text-muted">No strong match was identified among the candidates. This does not prove the idea is entirely unique.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
