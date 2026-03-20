"use client";

import { useState } from "react";

interface Competitor {
  name: string;
  strengths: string[];
  weaknesses: string[];
  marketShare: string;
  pricing: string;
  targetAudience: string;
}

interface Analysis {
  company: string;
  industry: string;
  competitors: Competitor[];
  swot: { strengths: string[]; weaknesses: string[]; opportunities: string[]; threats: string[] };
  marketPositioning: string;
  battleCards: { competitor: string; tips: string[] }[];
  marketTrends: string[];
  recommendations: string[];
}

export default function Home() {
  const [input, setInput] = useState({ company: "", industry: "" });
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState("");

  const analyze = async () => {
    if (!input.company.trim() || !input.industry.trim()) return;
    setLoading(true);
    setError("");
    setAnalysis(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");
      setAnalysis(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const copyAll = () => {
    if (!analysis) return;
    navigator.clipboard.writeText(JSON.stringify(analysis, null, 2));
  };

  return (
    <main className="min-h-screen bg-slate-900 text-white">
      <div className="bg-slate-800 border-b border-slate-700 py-6 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-cyan-400">🔍 Competitor Analyzer</h1>
          <p className="text-slate-400 mt-1">Enter a company + industry → get a full competitive intelligence report</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
        {/* Input */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1">🏢 Company Name</label>
              <input
                className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-cyan-500"
                placeholder="e.g. Stripe"
                value={input.company}
                onChange={(e) => setInput({ ...input, company: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1">🏭 Industry</label>
              <input
                className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white text-sm focus:outline-none focus:border-cyan-500"
                placeholder="e.g. Online Payments"
                value={input.industry}
                onChange={(e) => setInput({ ...input, industry: e.target.value })}
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">{input.company.length + input.industry.length} chars</span>
            <button
              onClick={analyze}
              disabled={loading || !input.company.trim() || !input.industry.trim()}
              className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold px-6 py-2.5 rounded-lg transition-colors"
            >
              {loading ? "🔍 Analyzing..." : "🔍 Analyze Competitors"}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 text-red-300 text-sm">❌ {error}</div>
        )}

        {analysis && <AnalysisReport analysis={analysis} onCopyAll={copyAll} />}
      </div>
    </main>
  );
}

function AnalysisReport({ analysis, onCopyAll }: { analysis: Analysis; onCopyAll: () => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">{analysis.company}</h2>
          <p className="text-slate-400 text-sm">{analysis.industry} · Competitive Analysis</p>
        </div>
        <button onClick={onCopyAll} className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1.5 rounded-md">
          📋 Copy Report
        </button>
      </div>

      {/* Market Trends */}
      {analysis.marketTrends.length > 0 && (
        <Card title="📈 Market Trends" color="border-blue-600">
          <ul className="space-y-1.5">
            {analysis.marketTrends.map((t, i) => <li key={i} className="text-slate-300 text-sm flex items-start gap-2"><span className="text-blue-400">▸</span>{t}</li>)}
          </ul>
        </Card>
      )}

      {/* SWOT */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card title="💪 Strengths" color="border-emerald-600">
          <ul className="space-y-1.5">{analysis.swot.strengths.map((s, i) => <li key={i} className="text-slate-300 text-sm flex items-start gap-2"><span className="text-emerald-400">✓</span>{s}</li>)}</ul>
        </Card>
        <Card title="📉 Weaknesses" color="border-red-600">
          <ul className="space-y-1.5">{analysis.swot.weaknesses.map((w, i) => <li key={i} className="text-slate-300 text-sm flex items-start gap-2"><span className="text-red-400">✗</span>{w}</li>)}</ul>
        </Card>
        <Card title="🚀 Opportunities" color="border-yellow-500">
          <ul className="space-y-1.5">{analysis.swot.opportunities.map((o, i) => <li key={i} className="text-slate-300 text-sm flex items-start gap-2"><span className="text-yellow-400">↑</span>{o}</li>)}</ul>
        </Card>
        <Card title="⚠️ Threats" color="border-orange-500">
          <ul className="space-y-1.5">{analysis.swot.threats.map((t, i) => <li key={i} className="text-slate-300 text-sm flex items-start gap-2"><span className="text-orange-400">!</span>{t}</li>)}</ul>
        </Card>
      </div>

      {/* Market Positioning */}
      <Card title="🎯 Market Positioning" color="border-purple-600">
        <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{analysis.marketPositioning}</p>
      </Card>

      {/* Competitors */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-3">🏢 Top Competitors</h3>
        <div className="space-y-4">
          {analysis.competitors.map((c, i) => (
            <div key={i} className="bg-slate-800 rounded-xl border border-slate-700 p-5">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-cyan-300">{c.name}</h4>
                <div className="flex gap-2">
                  {c.marketShare && <Badge text={`📊 ${c.marketShare}`} color="bg-blue-900/50 border-blue-700 text-blue-300" />}
                  {c.pricing && <Badge text={`💰 ${c.pricing}`} color="bg-emerald-900/50 border-emerald-700 text-emerald-300" />}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-slate-500 text-xs mb-1">Strengths</p>
                  <ul className="space-y-1">{c.strengths.map((s, j) => <li key={j} className="text-slate-300 flex items-start gap-1.5"><span className="text-emerald-400 shrink-0">✓</span>{s}</li>)}</ul>
                </div>
                <div>
                  <p className="text-slate-500 text-xs mb-1">Weaknesses</p>
                  <ul className="space-y-1">{c.weaknesses.map((w, j) => <li key={j} className="text-slate-300 flex items-start gap-1.5"><span className="text-red-400 shrink-0">✗</span>{w}</li>)}</ul>
                </div>
              </div>
              {c.targetAudience && <p className="text-slate-400 text-xs mt-2">👥 {c.targetAudience}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Battle Cards */}
      {analysis.battleCards.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-white mb-3">⚔️ Battle Cards</h3>
          <div className="space-y-3">
            {analysis.battleCards.map((bc, i) => (
              <div key={i} className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                <p className="font-semibold text-orange-300 text-sm mb-2">vs. {bc.competitor}</p>
                <ul className="space-y-1">{bc.tips.map((t, j) => <li key={j} className="text-slate-300 text-sm flex items-start gap-2"><span className="text-orange-400">⚔️</span>{t}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      <Card title="💡 Strategic Recommendations" color="border-indigo-600">
        <ul className="space-y-2">{analysis.recommendations.map((r, i) => <li key={i} className="text-slate-300 text-sm flex items-start gap-2"><span className="text-indigo-400 font-bold">{i + 1}.</span>{r}</li>)}</ul>
      </Card>
    </div>
  );
}

function Card({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return (
    <div className={`bg-slate-800 rounded-xl border-l-4 ${color} border-r border-t border-b border-slate-700 p-5`}>
      <h3 className="text-base font-semibold text-white mb-3">{title}</h3>
      {children}
    </div>
  );
}

function Badge({ text, color }: { text: string; color: string }) {
  return <span className={`${color} border px-2 py-0.5 rounded-full text-xs`}>{text}</span>;
}
