"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useUserProfile } from "@/context/UserProfileContext"
import AssessmentFlow from "@/components/assessment/AssessmentFlow"
import { ScoreRing } from "@/components/dashboard/ScoreRing"
import { CategoryCard } from "@/components/dashboard/CategoryCard"
import { PeerComparison } from "@/components/dashboard/PeerComparison"
import { AIInsight } from "@/components/dashboard/AIInsight"
import { ActionPlan } from "@/components/dashboard/ActionPlan"
import { WealthSimulator } from "@/components/simulator/WealthSimulator"
import { PortfolioAnalyzer } from "@/components/portfolio/PortfolioAnalyzer"
import { AICoach } from "@/components/coach/AICoach"
import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/lib/utils"
import Link from "next/link"
import {
  BarChart3, TrendingUp, PieChart, MessageSquare, Target, RotateCcw, ChevronRight, Sparkles, BookOpen,
} from "lucide-react"

type Tab = "overview" | "simulator" | "portfolio" | "action" | "coach"

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "overview", label: "Overview", icon: <BarChart3 size={16} /> },
  { id: "simulator", label: "Wealth Simulator", icon: <TrendingUp size={16} /> },
  { id: "action", label: "Action Plan", icon: <Target size={16} /> },
  { id: "coach", label: "AI Coach", icon: <MessageSquare size={16} /> },
]

export default function Home() {
  const { state, reset } = useUserProfile()
  const [tab, setTab] = useState<Tab>("overview")

  if (!state.profile) {
    return <LandingPage />
  }

  const { profile, healthScore, projection } = state
  if (!healthScore || !projection) return null

  return (
    <div className="min-h-screen gradient-hero">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-[#2a3050] bg-[#0f1117]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#4f9dff] to-[#9b6dff] flex items-center justify-center">
              <Sparkles size={13} className="text-white" />
            </div>
            <span className="font-bold text-[#f0f4ff] text-sm">FinCoach AI</span>
          </div>
          <div className="hidden sm:flex items-center gap-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  tab === t.id
                    ? "bg-[#4f9dff] text-white"
                    : "text-[#8b9bb8] hover:text-[#f0f4ff] hover:bg-[#1a1f2e]"
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Link href="/guide">
              <Button variant="ghost" size="sm">
                <BookOpen size={14} /> Guide
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={reset}>
              <RotateCcw size={14} /> Reset
            </Button>
          </div>
        </div>
        {/* Mobile tabs */}
        <div className="sm:hidden flex overflow-x-auto border-t border-[#2a3050] px-2 py-1 gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                tab === t.id ? "bg-[#4f9dff] text-white" : "text-[#8b9bb8]"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Score hero */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row items-center gap-6 mb-8 p-6 rounded-2xl border border-[#2a3050] bg-[#1a1f2e]/60 backdrop-blur"
        >
          <ScoreRing score={healthScore.overall} grade={healthScore.grade} />
          <div className="text-center sm:text-left">
            <p className="text-sm text-[#8b9bb8] mb-1">Your Financial Health Score</p>
            <h1 className="text-2xl font-black text-[#f0f4ff]">
              {healthScore.overall >= 85
                ? "You're in excellent financial shape 🚀"
                : healthScore.overall >= 70
                ? "Strong foundation with room to optimize"
                : healthScore.overall >= 55
                ? "Good progress — a few key areas to address"
                : "Important moves to make now"}
            </h1>
            <div className="flex flex-wrap gap-3 mt-3 justify-center sm:justify-start">
              <Stat label="Net Worth" value={formatCurrency(healthScore.netWorth, true)} color="#4f9dff" />
              <Stat label="HH Income" value={formatCurrency(healthScore.totalIncome, true)} color="#00d4aa" />
              <Stat label="Peer Rank" value={`Top ${100 - healthScore.peerPercentile}%`} color="#9b6dff" />
            </div>
          </div>
        </motion.div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {tab === "overview" && (
              <div className="space-y-6">
                <AIInsight profile={profile} score={healthScore} />
                <PeerComparison score={healthScore} />
                <div>
                  <h2 className="text-lg font-bold text-[#f0f4ff] mb-4">Health Categories</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.values(healthScore.categories).map((cat, i) => (
                      <CategoryCard key={cat.label} category={cat} delay={i * 0.08} />
                    ))}
                  </div>
                </div>
                <div className="flex justify-center">
                  <Button onClick={() => setTab("action")} className="gap-2">
                    View My Action Plan <ChevronRight size={16} />
                  </Button>
                </div>
              </div>
            )}
            {tab === "simulator" && (
              <WealthSimulator projection={projection} profile={profile} />
            )}
            {tab === "portfolio" && (
              <PortfolioAnalyzer initialDCA={profile.monthlyDCA} />
            )}
            {tab === "action" && (
              <ActionPlan score={healthScore} profile={profile} />
            )}
            {tab === "coach" && (
              <AICoach profile={profile} score={healthScore} />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Disclaimer */}
        <div className="mt-12 text-center text-xs text-[#4a5568] max-w-2xl mx-auto leading-relaxed">
          <strong className="text-[#8b9bb8]">Disclaimer:</strong> FinCoach AI is an educational tool for informational purposes only. All content is for financial literacy — it does not constitute personalized financial, investment, tax, or legal advice. Consult a licensed financial advisor before making financial decisions.
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="text-center">
      <p className="text-xs text-[#8b9bb8]">{label}</p>
      <p className="text-lg font-bold" style={{ color }}>{value}</p>
    </div>
  )
}

// ─── Age by Age Playbook preview ──────────────────────────────────────────────

const AGE_PREVIEWS = [
  {
    id: "18", label: "18", emoji: "🌱", color: "#00d4aa",
    headline: "Time is your only unfair advantage",
    stat: "$200/mo from 18", projection: "$1.25M by retirement",
    vs: "vs. $701K starting at 25",
    top3: ["Open a Roth IRA", "Build $1,000 emergency fund", "Invest in low-cost index funds"],
  },
  {
    id: "21", label: "21", emoji: "⚡", color: "#00d4aa",
    headline: "Your first paycheck is the most important one",
    stat: "$150/mo from 21", projection: "$693K by retirement",
    vs: "vs. $262K starting at 30",
    top3: ["Maximize employer 401(k) match", "Open a Roth IRA immediately", "Build $2,000–$5,000 emergency fund"],
  },
  {
    id: "25", label: "25", emoji: "⚡", color: "#4f9dff",
    headline: "Build the foundation before life gets complicated",
    stat: "$600/mo from 25", projection: "$2.1M by retirement",
    vs: "vs. $1.36M starting at 30",
    top3: ["Fund 3–6 month emergency fund", "Capture full 401(k) match", "Max your Roth IRA ($7,500)"],
  },
  {
    id: "30", label: "30", emoji: "🎯", color: "#9b6dff",
    headline: "The decade where ahead vs. behind diverges",
    stat: "$1,500/mo from 30", projection: "$3.4M by retirement",
    vs: "vs. $1.37M starting at 40",
    top3: ["Hit 1× salary in retirement savings", "Work toward maxing 401(k)", "Open HSA as a stealth IRA"],
  },
  {
    id: "35", label: "35", emoji: "🎯", color: "#9b6dff",
    headline: "Income rising — make sure wealth is rising faster",
    stat: "$2,000/mo from 35", projection: "$2.9M by retirement",
    vs: "vs. $1.84M starting at 40",
    top3: ["Verify 2× salary retirement benchmark", "Get term life insurance", "Start 529 for college savings"],
  },
  {
    id: "40", label: "40", emoji: "🏔️", color: "#ff8c42",
    headline: "The next 10 years are disproportionately impactful",
    stat: "$2,500/mo from 40", projection: "$4.6M by retirement",
    vs: "vs. $2.3M starting at 45",
    top3: ["Max 401(k) — $24,500 in 2026", "Audit your retirement gap now", "Build disability + estate plan"],
  },
  {
    id: "45", label: "45", emoji: "🏔️", color: "#ff8c42",
    headline: "20 years out — plenty of time if you start now",
    stat: "$2,500/mo from 45", projection: "$2.92M by retirement",
    vs: "vs. $1.80M starting at 50",
    top3: ["Close gap to 4× salary benchmark", "Plan college costs for teens", "Update estate plan"],
  },
  {
    id: "50", label: "50", emoji: "🎯", color: "#4f9dff",
    headline: "Catch-up contributions just unlocked — use every dollar",
    stat: "$3,500/mo at 50+", projection: "$2.37M by retirement",
    vs: "vs. $1.15M investing less",
    top3: ["Max $32,500 (401k + catch-up)", "Plan Social Security strategy", "Map healthcare to Medicare at 65"],
  },
  {
    id: "parents", label: "Parents", emoji: "👨‍👩‍👧", color: "#facc15",
    headline: "The greatest gift is a financial head start",
    stat: "$1,000/yr from age 10–18", projection: "$347K at their retirement",
    vs: "vs. $148K starting at 22",
    top3: ["Open custodial Roth IRA", "Start a 529 college plan", "Roll unused 529 to Roth (SECURE 2.0)"],
  },
]

function PlaybookPreview() {
  const [activeId, setActiveId] = useState("25")
  const active = AGE_PREVIEWS.find((a) => a.id === activeId) ?? AGE_PREVIEWS[0]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.75 }}
      className="mt-20 rounded-3xl border border-[#2a3050] overflow-hidden"
      style={{ background: "linear-gradient(135deg, #0d1117 0%, #1a1f2e 100%)" }}
    >
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b border-[#2a3050]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-left">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#facc15] uppercase tracking-widest mb-2">
              <BookOpen size={12} /> Age-by-Age Financial Playbook
            </div>
            <h2 className="text-2xl font-black text-[#f0f4ff]">
              Step-by-step priorities for every stage of life
            </h2>
            <p className="text-sm text-[#8b9bb8] mt-1">
              From your first paycheck to retirement — know exactly what to do and why.
            </p>
          </div>
          <Link href="/guide">
            <Button variant="secondary" size="sm" className="shrink-0">
              View Full Playbook <ChevronRight size={14} />
            </Button>
          </Link>
        </div>
      </div>

      {/* Age selector */}
      <div className="flex overflow-x-auto gap-1 px-4 py-3 border-b border-[#2a3050]">
        {AGE_PREVIEWS.map((a) => (
          <button
            key={a.id}
            onClick={() => setActiveId(a.id)}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 ${
              activeId === a.id
                ? "text-[#0f1117] shadow-lg scale-105"
                : "text-[#8b9bb8] hover:text-[#f0f4ff] hover:bg-[#2a3050]"
            }`}
            style={activeId === a.id ? { background: a.color } : {}}
          >
            {a.label}
          </button>
        ))}
      </div>

      {/* Preview content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeId}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-0"
        >
          {/* Left: headline + priorities */}
          <div className="p-6 border-r border-[#2a3050]">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">{active.emoji}</span>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full"
                style={{ color: active.color, background: active.color + "22" }}>
                Age {active.label} Cheat Sheet
              </span>
            </div>
            <h3 className="text-xl font-black text-[#f0f4ff] mb-4">{active.headline}</h3>
            <p className="text-xs font-bold text-[#8b9bb8] uppercase tracking-widest mb-2">Top 3 priorities</p>
            <div className="space-y-2">
              {active.top3.map((item, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-black mt-0.5"
                    style={{ background: active.color + "33", color: active.color }}>
                    {i + 1}
                  </span>
                  <span className="text-sm text-[#c0cce8]">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: projection callout */}
          <div className="p-6 flex flex-col justify-center items-center text-center gap-3">
            <p className="text-xs font-bold text-[#8b9bb8] uppercase tracking-widest">
              If you stay the course
            </p>
            <div>
              <p className="text-sm text-[#8b9bb8]">{active.stat}</p>
              <p className="text-4xl font-black mt-1" style={{ color: active.color }}>
                {active.projection}
              </p>
              <p className="text-sm mt-1" style={{ color: active.color + "aa" }}>
                {active.vs}
              </p>
            </div>
            <div className="w-full h-px bg-[#2a3050] my-1" />
            <Link href={`/guide`} className="w-full">
              <button className="w-full py-2.5 px-4 rounded-xl text-sm font-bold transition-all hover:opacity-90"
                style={{ background: active.color + "22", color: active.color, border: `1px solid ${active.color}44` }}>
                See full Age {active.label} guide →
              </button>
            </Link>
            <p className="text-xs text-[#4a5568]">
              8% avg return, educational estimate only
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}

function LandingPage() {
  const [showAssessment, setShowAssessment] = useState(false)

  if (showAssessment) {
    return (
      <div className="min-h-screen gradient-hero flex items-start justify-center py-12 px-4">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4f9dff] to-[#9b6dff] flex items-center justify-center">
                <Sparkles size={15} className="text-white" />
              </div>
              <span className="font-bold text-[#f0f4ff]">FinCoach AI</span>
            </div>
            <h2 className="text-2xl font-black text-[#f0f4ff]">Set up your financial profile</h2>
            <p className="text-[#8b9bb8] mt-2">Takes 2–5 minutes. No account required. Data stays in your browser.</p>
          </div>
          <div className="card-glass p-8">
            <AssessmentFlow />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen gradient-hero">
      <nav className="border-b border-[#2a3050]/50 px-4 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4f9dff] to-[#9b6dff] flex items-center justify-center">
              <Sparkles size={15} className="text-white" />
            </div>
            <span className="font-bold text-[#f0f4ff]">FinCoach AI</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/guide">
              <Button variant="outline" size="sm"><BookOpen size={13} /> Guide</Button>
            </Link>
            <Button size="sm" onClick={() => setShowAssessment(true)}>Get My Score</Button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 pt-20 pb-16 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#4f9dff]/30 bg-[#0d1a2e] text-xs text-[#4f9dff] font-semibold mb-6">
            <Sparkles size={12} /> AI-Powered Financial Health Assessment
          </div>
          <h1 className="text-5xl sm:text-7xl font-black text-[#f0f4ff] leading-tight mb-6">
            Know exactly{" "}
            <span className="bg-gradient-to-r from-[#4f9dff] to-[#9b6dff] bg-clip-text text-transparent">
              where you stand
            </span>
            <br />financially.
          </h1>
          <p className="text-xl text-[#8b9bb8] max-w-2xl mx-auto mb-10 leading-relaxed">
            Answer a few questions and instantly get your financial health score, peer benchmarking, wealth projections, and AI-powered coaching.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={() => setShowAssessment(true)} className="text-lg px-10">
              <Sparkles size={18} /> Get My Financial Score
            </Button>
            <Button size="lg" variant="outline" onClick={() => setShowAssessment(true)}>
              Explore Sample Profiles
            </Button>
          </div>
        </motion.div>

        {/* Age by Age Playbook — hero placement */}
        <PlaybookPreview />

        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="flex flex-wrap justify-center gap-3 mt-16"
        >
          {[
            "📊 Financial Health Score", "👥 Peer Benchmarking", "📈 Wealth Projections",
            "🤖 AI Coach", "✅ Action Plan",
          ].map((feat) => (
            <span key={feat} className="px-4 py-2 rounded-full border border-[#2a3050] bg-[#1a1f2e] text-sm text-[#8b9bb8]">
              {feat}
            </span>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-20 text-left"
        >
          {[
            {
              icon: "🎯",
              title: "Your Financial Health Score",
              desc: "Get a 0–100 score and letter grade across 6 categories: emergency fund, retirement readiness, debt, savings rate, diversification, and cash efficiency.",
            },
            {
              icon: "📈",
              title: "Interactive Wealth Simulator",
              desc: "See your wealth trajectory over time. Adjust return rates and extra savings with sliders. Visualize the real cost of waiting to invest.",
            },
            {
              icon: "🤖",
              title: "AI Financial Coach",
              desc: "Ask anything. Your AI coach knows your full financial profile and explains concepts, compares strategies, and helps you think through decisions.",
            },
          ].map((card) => (
            <div key={card.title} className="card-glass p-6">
              <div className="text-3xl mb-3">{card.icon}</div>
              <h3 className="font-bold text-[#f0f4ff] mb-2">{card.title}</h3>
              <p className="text-sm text-[#8b9bb8] leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
          className="mt-20 p-8 rounded-3xl border border-[#4f9dff]/20 bg-gradient-to-r from-[#0d1a2e] to-[#150d2e]"
        >
          <h2 className="text-3xl font-black text-[#f0f4ff] mb-3">Ready to see your score?</h2>
          <p className="text-[#8b9bb8] mb-6">No account. No credit card. Just answers.</p>
          <Button size="lg" onClick={() => setShowAssessment(true)}>
            Start in 2 Minutes <ChevronRight size={18} />
          </Button>
        </motion.div>

        <p className="text-xs text-[#4a5568] mt-8">
          Educational tool only. Not financial advice. Consult a licensed advisor before making financial decisions.
        </p>
      </div>
    </div>
  )
}
