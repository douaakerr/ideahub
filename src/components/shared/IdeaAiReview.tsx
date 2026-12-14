"use client";

import { useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, LoaderCircle, Sparkles } from "lucide-react";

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

function Score({ value }: { value: number }) {
  return (
    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border">
      <div className="h-full rounded-full bg-primary" style={{ width: value + "%" }} />
    </div>
  );
}

function Detail({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-border p-3">
      <h4 className="text-sm font-semibold text-primary">{title}</h4>
      <div className="mt-1.5 text-sm leading-6 text-muted">{children}</div>
    </div>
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

      {analysis && (
        <div className="mt-4 space-y-4">
          <div className="rounded-lg border border-border bg-surface p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-primary">AI recommendation</span>
              <span className="badge badge-category">
                {analysis.recommendation.replaceAll("_", " ")}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-foreground">{analysis.summary}</p>
            <p className="mt-2 text-xs text-muted">
              Advisory only. The administrator makes the final decision.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Detail title={"Quality · " + levelLabel[analysis.quality.level] + " · " + analysis.quality.score + "/100"}>
              {analysis.quality.reasoning}
              <Score value={analysis.quality.score} />
            </Detail>
            <Detail title={"Originality · " + levelLabel[analysis.originality.level]}>
              {analysis.originality.reasoning}
            </Detail>
            <Detail title={"Feasibility · " + levelLabel[analysis.feasibility.level] + " · " + analysis.feasibility.score + "/100"}>
              {analysis.feasibility.reasoning}
              <Score value={analysis.feasibility.score} />
            </Detail>
            <Detail title={"Clarity · " + analysis.clarity.score + "/100"}>
              {analysis.clarity.feedback}
              <Score value={analysis.clarity.score} />
            </Detail>
            <Detail title={"Club value · " + analysis.value.score + "/100"}>
              {analysis.value.expectedImpact}
              <Score value={analysis.value.score} />
            </Detail>
          </div>

          {(analysis.feasibility.risks.length > 0 || analysis.feasibility.requirements.length > 0 || analysis.clarity.missingDetails.length > 0) && (
            <div className="grid gap-3 sm:grid-cols-2">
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

          <div className="rounded-lg border border-border p-4">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-primary">
              <CheckCircle2 className="h-4 w-4" />
              Similar submissions
            </h4>
            <p className="mt-1 text-xs text-muted">
              Scanned {comparison?.searchedIdeas ?? 0} of {comparison?.totalIdeas ?? 0} existing submissions. The AI received up to 8 relevant candidates.
            </p>
            {analysis.originality.similarIdeas.length > 0 ? (
              <div className="mt-3 space-y-2">
                {analysis.originality.similarIdeas.map((item) => {
                  const candidate = comparison?.candidates.find((idea) => idea.id === item.ideaId);
                  if (!candidate) return null;
                  return (
                    <div key={item.ideaId} className="rounded-md bg-surface p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-medium text-primary">{candidate.title}</span>
                        <span className="text-xs text-muted">{item.similarityScore}% · {candidate.status}</span>
                      </div>
                      <p className="mt-1 text-sm text-muted">{item.reason}</p>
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
