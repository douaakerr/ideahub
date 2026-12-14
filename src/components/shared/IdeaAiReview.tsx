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

const levelLabel: Record<string, string> = {
  GOOD: "Good",
  MEDIUM: "Medium",
  POOR: "Poor",
  HIGH: "High",
  MODERATE: "Moderate",
  LOW: "Low",
  UNCERTAIN: "Uncertain",
};

function scoreTone(value: number) {
  if (value >= 75) return "text-success";
  if (value >= 50) return "text-warning";
  return "text-error";
}

function scoreBar(value: number) {
  if (value >= 75) return "bg-success";
  if (value >= 50) return "bg-warning";
  return "bg-error";
}

function ScoreBar({ value }: { value: number }) {
  const safeValue = Math.max(0, Math.min(100, value));
  return (
    <div
      className="mt-2 h-2 overflow-hidden rounded-full bg-border"
      role="progressbar"
      aria-label="Score"
      aria-valuenow={safeValue}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-all duration-700 ${scoreBar(safeValue)}`}
        style={{ width: safeValue + "%" }}
      />
    </div>
  );
}

function MetricCard({
  title,
  score,
  description,
  icon,
}: {
  title: string;
  score: number;
  description: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-muted">{title}</span>
        <span className="text-muted">{icon}</span>
      </div>
      <div className="mt-3 flex items-end gap-1">
        <span className={`text-3xl font-bold tracking-tight ${scoreTone(score)}`}>
          {score}
        </span>
        <span className="mb-1 text-xs text-muted">/100</span>
      </div>
      <ScoreBar value={score} />
      <p className="mt-3 text-xs leading-5 text-muted">{description}</p>
    </div>
  );
}

function Detail({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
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
      className: "border-success/30 bg-success/10 text-success",
      icon: <CheckCircle2 className="h-5 w-5" />,
    };
  }
  if (recommendation === "IMPROVE") {
    return {
      label: "Improve",
      description: "The idea has potential, but some parts should be strengthened first.",
      className: "border-warning/30 bg-warning/10 text-warning",
      icon: <TrendingUp className="h-5 w-5" />,
    };
  }
  return {
    label: "Review carefully",
    description: "Some concerns need administrator attention before making a decision.",
    className: "border-error/30 bg-error/10 text-error",
    icon: <AlertTriangle className="h-5 w-5" />,
  };
}

function OriginalityBadge({ level }: { level: Analysis["originality"]["level"] }) {
  const styles: Record<Analysis["originality"]["level"], string> = {
    HIGH: "border-success/30 bg-success/10 text-success",
    MODERATE: "border-warning/30 bg-warning/10 text-warning",
    LOW: "border-error/30 bg-error/10 text-error",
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
      const response = await fetch("/api/admin/ideas/" + ideaId + "/analyze", {
        method: "POST",
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "Could not analyze this idea.");
      }
      setAnalysis(data.analysis);
      setComparison(data.comparison);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not analyze this idea.");
    } finally {
      setBusy(false);
    }
  }

  const recommendation = analysis ? recommendationStyle(analysis.recommendation) : null;

  return (
    <section className="mt-4 border-t border-border pt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-semibold text-primary">
            <Sparkles className="h-4 w-4" />
            AI idea review
          </h3>
          <p className="mt-1 text-xs text-muted">
            Get an AI assessment before making your moderation decision.
          </p>
        </div>
        <button type="button" onClick={runAnalysis} disabled={busy} className="btn-secondary">
          {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {busy ? "Analyzing..." : analysis ? "Analyze again" : "Analyze with AI"}
        </button>
      </div>

      {error && (
        <div className="mt-3 flex items-start gap-2 rounded-md border border-error/30 bg-error/5 p-3 text-sm text-error">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {analysis && recommendation && (
        <div className="mt-4 space-y-4">
          <div className="overflow-hidden rounded-xl border border-border">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-muted" />
                <span className="text-sm font-semibold text-primary">Idea analysis dashboard</span>
              </div>
              <span className="text-xs text-muted">AI-generated assessment</span>
            </div>
            <div className="p-4">
              <div className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4 ${recommendation.className}`}>
                <div className="flex items-center gap-3">
                  {recommendation.icon}
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide opacity-80">Recommendation</p>
                    <p className="mt-0.5 text-lg font-bold">{recommendation.label}</p>
                  </div>
                </div>
                <p className="max-w-md text-sm leading-5">{recommendation.description}</p>
              </div>
              <p className="mt-4 text-sm leading-6 text-foreground">{analysis.summary}</p>
              <p className="mt-2 text-xs text-muted">
                Advisory only. The administrator makes the final decision.
              </p>
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center gap-2">
              <Target className="h-4 w-4 text-muted" />
              <h4 className="text-sm font-semibold text-primary">Evaluation overview</h4>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                title="Quality"
                score={analysis.quality.score}
                description={levelLabel[analysis.quality.level] + " · " + analysis.quality.reasoning}
                icon={<Sparkles className="h-4 w-4" />}
              />
              <MetricCard
                title="Feasibility"
                score={analysis.feasibility.score}
                description={levelLabel[analysis.feasibility.level] + " · " + analysis.feasibility.reasoning}
                icon={<ShieldCheck className="h-4 w-4" />}
              />
              <MetricCard
                title="Clarity"
                score={analysis.clarity.score}
                description={analysis.clarity.feedback}
                icon={<Lightbulb className="h-4 w-4" />}
              />
              <MetricCard
                title="Expected value"
                score={analysis.value.score}
                description={analysis.value.expectedImpact}
                icon={<ArrowUpRight className="h-4 w-4" />}
              />
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(240px,0.8fr)]">
            <Detail title="Originality assessment">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span>Originality level</span>
                <OriginalityBadge level={analysis.originality.level} />
              </div>
              <p>{analysis.originality.reasoning}</p>
            </Detail>
            <div className="rounded-xl border border-border bg-surface p-4">
              <h4 className="text-sm font-semibold text-primary">Database comparison</h4>
              <p className="mt-2 text-3xl font-bold text-primary">
                {comparison?.searchedIdeas ?? 0}
                <span className="ml-1 text-sm font-normal text-muted">
                  / {comparison?.totalIdeas ?? 0}
                </span>
              </p>
              <p className="mt-1 text-xs text-muted">Existing submissions scanned in this review</p>
              <ScoreBar
                value={comparison?.totalIdeas
                  ? (comparison.searchedIdeas / comparison.totalIdeas) * 100
                  : 0}
              />
              <p className="mt-3 text-xs leading-5 text-muted">
                Up to 8 relevant candidates were selected for AI comparison. This search does not prove that an idea is unique.
              </p>
            </div>
          </div>

          {(analysis.feasibility.risks.length > 0 ||
            analysis.feasibility.requirements.length > 0 ||
            analysis.clarity.missingDetails.length > 0) && (
            <div className="grid gap-3 md:grid-cols-2">
              {analysis.feasibility.risks.length > 0 && (
                <Detail title="Potential risks">
                  <ul className="list-disc space-y-1 pl-4">
                    {analysis.feasibility.risks.map((item, index) => <li key={index}>{item}</li>)}
                  </ul>
                </Detail>
              )}
              {analysis.feasibility.requirements.length > 0 && (
                <Detail title="Likely requirements">
                  <ul className="list-disc space-y-1 pl-4">
                    {analysis.feasibility.requirements.map((item, index) => <li key={index}>{item}</li>)}
                  </ul>
                </Detail>
              )}
              {analysis.clarity.missingDetails.length > 0 && (
                <Detail title="Details to clarify">
                  <ul className="list-disc space-y-1 pl-4">
                    {analysis.clarity.missingDetails.map((item, index) => <li key={index}>{item}</li>)}
                  </ul>
                </Detail>
              )}
            </div>
          )}

          <div className="rounded-xl border border-border p-4">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-primary">
              <CheckCircle2 className="h-4 w-4" />
              Similar submissions
            </h4>
            <p className="mt-1 text-xs text-muted">
              The AI compared the idea with the most relevant candidates found by the initial text search.
            </p>
            {analysis.originality.similarIdeas.length > 0 ? (
              <div className="mt-3 space-y-3">
                {analysis.originality.similarIdeas.map((item) => {
                  const candidate = comparison?.candidates.find((idea) => idea.id === item.ideaId);
                  if (!candidate) return null;
                  return (
                    <div key={item.ideaId} className="rounded-lg bg-surface p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-medium text-primary">{candidate.title}</span>
                        <span className="text-xs font-semibold text-primary">{item.similarityScore}% match</span>
                      </div>
                      <ScoreBar value={item.similarityScore} />
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs text-muted">{candidate.category} · {candidate.status}</span>
                      </div>
                      <p className="mt-2 text-sm leading-5 text-muted">{item.reason}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">
                No strong match was identified among the candidates. This does not prove the idea is entirely unique.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
