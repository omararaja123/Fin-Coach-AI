"use client"

import { motion } from "framer-motion"
import { CategoryScore, LetterGrade } from "@/lib/types"
import { Card } from "@/components/ui/card"

const GRADE_COLOR: Record<string, string> = {
  "A+": "#00d4aa", "A": "#00d4aa", "A-": "#4ade80",
  "B+": "#a3e635", "B": "#facc15", "B-": "#fb923c",
  "C+": "#f97316", "C": "#f97316", "C-": "#ef4444",
  "D": "#ef4444", "F": "#dc2626",
}

const GRADE_BG: Record<string, string> = {
  "A+": "rgba(0,212,170,0.1)", "A": "rgba(0,212,170,0.1)", "A-": "rgba(74,222,128,0.1)",
  "B+": "rgba(163,230,53,0.1)", "B": "rgba(250,204,21,0.1)", "B-": "rgba(251,146,60,0.1)",
  "C+": "rgba(249,115,22,0.1)", "C": "rgba(249,115,22,0.1)", "C-": "rgba(239,68,68,0.1)",
  "D": "rgba(239,68,68,0.1)", "F": "rgba(220,38,38,0.1)",
}

const ICONS: Record<string, string> = {
  "Emergency Fund": "🛡️",
  "Retirement Readiness": "🏖️",
  "Debt Management": "⚖️",
  "Savings Rate": "💰",
  "Investment Diversification": "📊",
  "Cash Efficiency": "💵",
}

interface CategoryCardProps {
  category: CategoryScore
  delay?: number
}

export function CategoryCard({ category, delay = 0 }: CategoryCardProps) {
  const color = GRADE_COLOR[category.grade] ?? "#4f9dff"
  const bg = GRADE_BG[category.grade] ?? "rgba(79,157,255,0.1)"

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <Card className="hover:border-[#4f9dff]/30 transition-colors">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xl">{ICONS[category.label] ?? "📈"}</span>
            <span className="text-sm font-semibold text-[#f0f4ff]">{category.label}</span>
          </div>
          <div
            className="rounded-lg px-2.5 py-1 text-sm font-black"
            style={{ color, background: bg }}
          >
            {category.grade}
          </div>
        </div>

        {/* Score bar */}
        <div className="mb-3">
          <div className="flex justify-between text-xs text-[#8b9bb8] mb-1.5">
            <span>Score</span>
            <span>{category.score}/100</span>
          </div>
          <div className="h-2 rounded-full bg-[#2a3050] overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: color }}
              initial={{ width: 0 }}
              animate={{ width: `${category.score}%` }}
              transition={{ delay: delay + 0.2, duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </div>

        <p className="text-xs text-[#8b9bb8] leading-relaxed">{category.feedback}</p>
        <p className="text-xs text-[#4a5568] mt-2 italic">{category.benchmark}</p>
      </Card>
    </motion.div>
  )
}
