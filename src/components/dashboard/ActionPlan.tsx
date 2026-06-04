"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { CheckCircle2, Circle, Clock, TrendingUp, Target } from "lucide-react"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { FinancialHealthScore, UserProfile } from "@/lib/types"
import { getTotalIncome } from "@/lib/scoring"
import { get401kLimit, getIRALimit, LIMITS_2026 } from "@/lib/constants"

interface ActionItem {
  id: string
  title: string
  description: string
  impact: "high" | "medium" | "low"
  timeframe: "now" | "soon" | "long"
}

function generateActions(score: FinancialHealthScore, profile: UserProfile): ActionItem[] {
  const actions: ActionItem[] = []
  const totalIncome = getTotalIncome(profile)

  // Emergency fund
  if (score.categories.emergencyFund.score < 65) {
    const monthlyExp = profile.primaryIncome.baseSalary / 12 * 0.7
    const target = monthlyExp * 6
    const gap = Math.max(target - profile.cashAndHYSA, 0)
    actions.push({
      id: "ef", timeframe: "now", impact: "high",
      title: "Build your emergency fund",
      description: `Automate a monthly transfer to a high-yield savings account until you reach $${Math.round(target / 1000)}K (6 months of expenses). You need ~$${Math.round(gap / 1000)}K more.`,
    })
  }

  // Credit card debt
  if (profile.creditCardDebt > 1000) {
    actions.push({
      id: "cc", timeframe: "now", impact: "high",
      title: "Eliminate high-interest credit card debt",
      description: `You have $${profile.creditCardDebt.toLocaleString()} in credit card debt. At typical 20%+ APR, every dollar paid off here delivers a guaranteed 20% return. This is the highest-ROI action available.`,
    })
  }

  // 401k match
  if ((profile.employerMatchRate ?? 0) > 0 && profile.annual401kContributionRate < (profile.employerMatchRate ?? 0)) {
    actions.push({
      id: "match", timeframe: "now", impact: "high",
      title: "Capture full employer 401(k) match",
      description: `Contribute at least ${((profile.employerMatchRate ?? 0) * 100).toFixed(0)}% to your 401(k) to get the full employer match — that's an immediate 100% return on those dollars.`,
    })
  }

  // Roth IRA
  const iraLimit = getIRALimit(profile.age)
  if (profile.annualRothContribution < iraLimit && totalIncome > 0) {
    const catchupNote = profile.age >= 60 && profile.age <= 63
      ? "Ages 60–63 qualify for the SECURE 2.0 super catch-up — your limit is $8,500."
      : profile.age >= 50
      ? "Age 50+ catch-up raises your limit to $8,500."
      : ""
    actions.push({
      id: "roth", timeframe: "now", impact: "high",
      title: "Max your Roth IRA contribution",
      description: `The ${LIMITS_2026.TAX_YEAR} Roth IRA limit is $${LIMITS_2026.IRA_UNDER_50.toLocaleString()} (under 50). ${catchupNote} Tax-free growth for decades is one of the most powerful vehicles available. If your income exceeds the phase-out range, explore the Backdoor Roth strategy.`.trim(),
    })
  }

  // Cash efficiency
  if (score.categories.cashEfficiency.score < 70) {
    const monthlyExp = profile.primaryIncome.baseSalary / 12 * 0.7
    const excess = Math.max(profile.cashAndHYSA - monthlyExp * 6, 0)
    if (excess > 10_000) {
      actions.push({
        id: "cash", timeframe: "soon", impact: "medium",
        title: "Put excess cash to work",
        description: `You may have ~$${Math.round(excess / 1000)}K above your emergency fund threshold. Consider a systematic investment plan (DCA) to deploy this into your portfolio over 6–12 months rather than all at once.`,
      })
    }
  }

  // Diversification — VGT concentration
  const hasVGT = profile.monthlyDCA.some((p) => p.ticker === "VGT")
  const hasIntl = profile.monthlyDCA.some((p) => ["VXUS", "IEMG"].includes(p.ticker))
  if (hasVGT && !hasIntl) {
    actions.push({
      id: "intl", timeframe: "soon", impact: "medium",
      title: "Add international diversification",
      description: "Your DCA is concentrated in US tech (VGT). Adding international exposure (e.g., VXUS) provides diversification across 7,000+ companies in 45+ countries, reducing single-country risk.",
    })
  }

  // Max 401k
  const { employee: max401k, label: max401kLabel } = get401kLimit(profile.age)
  const current401k = profile.primaryIncome.baseSalary * profile.annual401kContributionRate
  if (current401k < max401k && score.categories.retirementReadiness.score < 80) {
    const superCatchupNote = profile.age >= 60 && profile.age <= 63
      ? " Your age qualifies for the SECURE 2.0 super catch-up of $11,250 — a higher limit than the standard 50+ catch-up."
      : ""
    actions.push({
      id: "max401", timeframe: "soon", impact: "high",
      title: "Increase 401(k) contributions toward the limit",
      description: `The ${LIMITS_2026.TAX_YEAR} 401(k) employee limit is ${max401kLabel}.${superCatchupNote} You're currently contributing ~$${Math.round(current401k / 1000)}K. Increasing reduces taxable income and accelerates tax-deferred compounding. Combined employer + employee contributions can reach up to $${LIMITS_2026.K401_TOTAL_MAX.toLocaleString()}.`,
    })
  }

  // Backdoor Roth for high earners
  if (totalIncome > 160_000 && profile.annualRothContribution > 0) {
    actions.push({
      id: "backdoor", timeframe: "long", impact: "medium",
      title: "Learn about Backdoor Roth IRA strategy",
      description: "At your income level, direct Roth IRA contributions may be limited. The Backdoor Roth (non-deductible Traditional IRA → conversion) is a legal workaround. Deep-dive guide: physicianonfire.com/backdoor — explore with a tax professional before executing.",
    })
  }

  // Rebalancing
  if (profile.taxableBrokerage > 100_000) {
    actions.push({
      id: "rebal", timeframe: "long", impact: "medium",
      title: "Review portfolio rebalancing schedule",
      description: "With a substantial taxable portfolio, set an annual rebalancing calendar. Tax-loss harvesting opportunities in taxable accounts can offset gains elsewhere — worth understanding as a concept.",
    })
  }

  // HSA
  if (!profile.hsa || profile.hsa === 0) {
    actions.push({
      id: "hsa", timeframe: "long", impact: "medium",
      title: "Explore Health Savings Account (HSA)",
      description: "If you have a high-deductible health plan, an HSA offers triple tax advantages: deductible contributions, tax-free growth, and tax-free withdrawals for medical expenses. Often called a 'stealth IRA.'",
    })
  }

  return actions.slice(0, 9)
}

const IMPACT_COLORS = { high: "#00d4aa", medium: "#ff8c42", low: "#8b9bb8" }
const TIME_LABELS = { now: "Immediate", soon: "1–12 Months", long: "1–5 Years" }
const TIME_ICONS = { now: <Clock size={14} />, soon: <Target size={14} />, long: <TrendingUp size={14} /> }

export function ActionPlan({ score, profile }: { score: FinancialHealthScore; profile: UserProfile }) {
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const actions = generateActions(score, profile)

  const groups = {
    now: actions.filter((a) => a.timeframe === "now"),
    soon: actions.filter((a) => a.timeframe === "soon"),
    long: actions.filter((a) => a.timeframe === "long"),
  }

  function toggle(id: string) {
    setChecked((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  return (
    <div className="space-y-6">
      {(["now", "soon", "long"] as const).map((timeframe) => (
        groups[timeframe].length > 0 && (
          <Card key={timeframe}>
            <CardHeader>
              <div className="flex items-center gap-2 text-[#f0f4ff]">
                {TIME_ICONS[timeframe]}
                <CardTitle>{TIME_LABELS[timeframe]}</CardTitle>
              </div>
              <CardDescription>
                {timeframe === "now" && "High-impact actions to take this month"}
                {timeframe === "soon" && "Optimizations to implement over the next year"}
                {timeframe === "long" && "Strategic moves for your long-term wealth plan"}
              </CardDescription>
            </CardHeader>
            <div className="space-y-3">
              {groups[timeframe].map((action, i) => (
                <motion.div
                  key={action.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`flex gap-3 p-3 rounded-xl border transition-colors cursor-pointer ${
                    checked.has(action.id)
                      ? "border-[#2a3050] bg-[#0f1117] opacity-60"
                      : "border-[#2a3050] hover:border-[#4f9dff]/30"
                  }`}
                  onClick={() => toggle(action.id)}
                >
                  <div className="mt-0.5 flex-shrink-0">
                    {checked.has(action.id)
                      ? <CheckCircle2 size={18} className="text-[#00d4aa]" />
                      : <Circle size={18} className="text-[#8b9bb8]" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-sm font-semibold ${checked.has(action.id) ? "line-through text-[#8b9bb8]" : "text-[#f0f4ff]"}`}>
                        {action.title}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{
                        color: IMPACT_COLORS[action.impact],
                        background: IMPACT_COLORS[action.impact] + "22",
                      }}>
                        {action.impact} impact
                      </span>
                    </div>
                    <p className="text-xs text-[#8b9bb8] mt-1 leading-relaxed">
                      {action.description.includes("physicianonfire.com/backdoor") ? (
                        <>
                          {action.description.replace("physicianonfire.com/backdoor", "").replace("Deep-dive guide: ", "").replace(" — explore with a tax professional before executing.", "")}
                          {" "}Deep-dive guide:{" "}
                          <a
                            href="https://www.physicianonfire.com/backdoor/"
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-[#4f9dff] underline underline-offset-2 hover:text-[#7ab8ff]"
                          >
                            physicianonfire.com/backdoor
                          </a>
                          {" "}— explore with a tax professional before executing.
                        </>
                      ) : action.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        )
      ))}
    </div>
  )
}
