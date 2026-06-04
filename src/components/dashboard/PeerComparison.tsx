"use client"

import { motion } from "framer-motion"
import { FinancialHealthScore } from "@/lib/types"
import { formatCurrency } from "@/lib/utils"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"

export function PeerComparison({ score }: { score: FinancialHealthScore }) {
  const percentile = score.peerPercentile

  return (
    <Card>
      <CardHeader>
        <CardTitle>How You Compare</CardTitle>
        <p className="text-sm text-[#8b9bb8]">Benchmarked against {score.peerGroup}</p>
      </CardHeader>

      <div className="space-y-5">
        {/* Percentile bar */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-[#8b9bb8]">Net Worth Percentile</span>
            <span className="font-bold text-[#00d4aa]">Top {100 - percentile}%</span>
          </div>
          <div className="relative h-8 bg-[#2a3050] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-[#4f9dff] to-[#00d4aa] rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${percentile}%` }}
              transition={{ duration: 1.2, ease: "easeOut", delay: 0.5 }}
            />
            <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
              Better than {percentile}% of {score.peerGroup}
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Your Net Worth" value={formatCurrency(score.netWorth, true)} highlight />
          <StatBox label="Household Income" value={formatCurrency(score.totalIncome, true)} />
          <StatBox
            label="Financial Health"
            value={`${score.overall}/100`}
            sub={`Grade: ${score.grade}`}
          />
          <StatBox
            label="Peer Percentile"
            value={`${percentile}th`}
            sub="net worth rank"
          />
        </div>

        {/* Strengths and gaps */}
        <div className="grid grid-cols-2 gap-3">
          {score.strengths.length > 0 && (
            <div className="rounded-xl bg-[#003d30] border border-[#00d4aa]/20 p-3">
              <p className="text-xs font-semibold text-[#00d4aa] mb-2">✓ Strengths</p>
              {score.strengths.map((s) => (
                <p key={s} className="text-xs text-[#8b9bb8]">• {s}</p>
              ))}
            </div>
          )}
          {score.gaps.length > 0 && (
            <div className="rounded-xl bg-[#3d0015] border border-[#ff4d6d]/20 p-3">
              <p className="text-xs font-semibold text-[#ff4d6d] mb-2">⚠ Focus Areas</p>
              {score.gaps.map((g) => (
                <p key={g} className="text-xs text-[#8b9bb8]">• {g}</p>
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}

function StatBox({ label, value, sub, highlight }: { label: string; value: string; sub?: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl p-3 border ${highlight ? "border-[#4f9dff]/30 bg-[#0d1a2e]" : "border-[#2a3050] bg-[#0f1117]"}`}>
      <p className="text-xs text-[#8b9bb8]">{label}</p>
      <p className={`text-lg font-bold mt-0.5 ${highlight ? "text-[#4f9dff]" : "text-[#f0f4ff]"}`}>{value}</p>
      {sub && <p className="text-xs text-[#8b9bb8] mt-0.5">{sub}</p>}
    </div>
  )
}
