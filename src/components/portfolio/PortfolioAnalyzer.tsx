"use client"

import { useState, useMemo } from "react"
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { motion } from "framer-motion"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PortfolioHolding, AssetClass, DCAPosition } from "@/lib/types"
import { ETF_DATABASE } from "@/lib/benchmarks"
import { formatPercent } from "@/lib/utils"
import { Plus, Trash2 } from "lucide-react"

const ASSET_CLASS_LABELS: Record<AssetClass, string> = {
  us_equity: "US Equity",
  intl_equity: "Intl Equity",
  bonds: "Bonds",
  real_estate: "Real Estate",
  cash: "Cash",
  crypto: "Crypto",
  alternatives: "Alternatives",
  other: "Other",
}

const ASSET_CLASS_COLORS: Record<AssetClass, string> = {
  us_equity: "#4f9dff",
  intl_equity: "#00d4aa",
  bonds: "#9b6dff",
  real_estate: "#ff8c42",
  cash: "#facc15",
  crypto: "#ff4d6d",
  alternatives: "#a3e635",
  other: "#8b9bb8",
}

const SUGGESTED_ALLOCATIONS = {
  growth: { us_equity: 0.55, intl_equity: 0.25, bonds: 0.15, real_estate: 0.05 },
  moderate: { us_equity: 0.45, intl_equity: 0.20, bonds: 0.30, real_estate: 0.05 },
  aggressive: { us_equity: 0.65, intl_equity: 0.25, bonds: 0.05, real_estate: 0.05 },
  conservative: { us_equity: 0.30, intl_equity: 0.15, bonds: 0.50, real_estate: 0.05 },
}

interface RowEntry { ticker: string; pct: string }

interface PortfolioAnalyzerProps {
  initialDCA?: DCAPosition[]
}

export function PortfolioAnalyzer({ initialDCA = [] }: PortfolioAnalyzerProps) {
  const [rows, setRows] = useState<RowEntry[]>(
    initialDCA.length > 0
      ? initialDCA.map((d) => ({ ticker: d.ticker, pct: "" }))
      : [
          { ticker: "SPY", pct: "60" },
          { ticker: "BND", pct: "25" },
          { ticker: "VXUS", pct: "15" },
        ]
  )
  const [targetRisk, setTargetRisk] = useState<keyof typeof SUGGESTED_ALLOCATIONS>("growth")

  function addRow() {
    setRows((r) => [...r, { ticker: "", pct: "" }])
  }

  function updateRow(i: number, field: keyof RowEntry, value: string) {
    setRows((r) => r.map((row, j) => (j === i ? { ...row, [field]: value } : row)))
  }

  function removeRow(i: number) {
    setRows((r) => r.filter((_, j) => j !== i))
  }

  const { holdings, allocation, totalPct, insights, concentrationRisks } = useMemo(() => {
    const validRows = rows.filter((r) => r.ticker && parseFloat(r.pct) > 0)
    const totalPct = validRows.reduce((s, r) => s + parseFloat(r.pct), 0)

    const holdings: PortfolioHolding[] = validRows.map((r) => {
      const info = ETF_DATABASE[r.ticker.toUpperCase()]
      return {
        ticker: r.ticker.toUpperCase(),
        name: info?.name ?? r.ticker,
        percentage: parseFloat(r.pct) / 100,
        assetClass: info?.assetClass ?? "other",
        expenseRatio: info?.expenseRatio,
      }
    })

    const allocation: Partial<Record<AssetClass, number>> = {}
    holdings.forEach((h) => {
      allocation[h.assetClass] = (allocation[h.assetClass] ?? 0) + h.percentage
    })

    const insights: string[] = []
    const concentrationRisks: string[] = []

    // Concentration risk
    holdings.forEach((h) => {
      if (h.percentage > 0.25 && h.assetClass !== "us_equity") {
        concentrationRisks.push(`${h.ticker} is ${formatPercent(h.percentage)} of your portfolio — high single-position concentration`)
      }
    })

    // Sector concentration
    const usTechish = holdings.filter((h) => ["VGT", "QQQ", "ARKK"].includes(h.ticker))
    if (usTechish.reduce((s, h) => s + h.percentage, 0) > 0.3) {
      concentrationRisks.push("Heavy tech/growth sector concentration. Tech tends to be volatile during rate-rising cycles.")
    }

    // International exposure
    const intl = allocation.intl_equity ?? 0
    if (intl < 0.10 && totalPct > 0) {
      insights.push("International equity is under 10% of your portfolio. Many advisors suggest 20–30% international exposure for broader diversification.")
    }

    // Bond allocation
    const bonds = allocation.bonds ?? 0
    if (bonds === 0 && totalPct > 0) {
      insights.push("No bond allocation detected. Bonds can reduce portfolio volatility, especially as you approach a target date.")
    }

    // Low expense ratios
    const avgExpense = holdings.filter((h) => h.expenseRatio !== undefined).reduce((s, h) => s + (h.expenseRatio ?? 0) * h.percentage, 0)
    if (avgExpense < 0.001 && holdings.length > 0 && holdings.some((h) => h.expenseRatio !== undefined)) {
      insights.push(`Your weighted average expense ratio is approximately ${(avgExpense * 100).toFixed(3)}% — excellent. Low costs compound significantly over time.`)
    }

    if (insights.length === 0 && totalPct > 0) {
      insights.push("Your portfolio shows broad diversification across asset classes. Consistency and low costs matter more than optimization at this stage.")
    }

    return { holdings, allocation, totalPct, insights, concentrationRisks }
  }, [rows])

  const pieData = Object.entries(allocation)
    .filter(([, v]) => (v ?? 0) > 0)
    .map(([key, value]) => ({
      name: ASSET_CLASS_LABELS[key as AssetClass],
      value: Math.round((value ?? 0) * 100),
      color: ASSET_CLASS_COLORS[key as AssetClass],
    }))

  const suggestedData = Object.entries(SUGGESTED_ALLOCATIONS[targetRisk])
    .filter(([, v]) => v > 0)
    .map(([key, value]) => ({
      name: ASSET_CLASS_LABELS[key as AssetClass],
      value: Math.round(value * 100),
      color: ASSET_CLASS_COLORS[key as AssetClass],
    }))

  return (
    <div className="space-y-6">
      {/* Holdings input */}
      <Card>
        <CardHeader>
          <CardTitle>Your Portfolio</CardTitle>
          <CardDescription>Enter your holdings with approximate allocation percentages</CardDescription>
        </CardHeader>
        <div className="space-y-2 mb-4">
          <div className="grid grid-cols-5 gap-2 text-xs text-[#8b9bb8] px-1">
            <span className="col-span-2">Ticker / Fund</span>
            <span className="col-span-2">% of Portfolio</span>
            <span />
          </div>
          {rows.map((row, i) => (
            <div key={i} className="grid grid-cols-5 gap-2 items-center">
              <Input className="col-span-2 uppercase" value={row.ticker}
                onChange={(e) => updateRow(i, "ticker", e.target.value.toUpperCase())}
                placeholder="VOO" />
              <Input className="col-span-2" value={row.pct} type="number"
                onChange={(e) => updateRow(i, "pct", e.target.value)}
                placeholder="25" />
              <button onClick={() => removeRow(i)} className="text-[#8b9bb8] hover:text-[#ff4d6d] transition-colors flex justify-center">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={addRow}>
            <Plus size={14} /> Add holding
          </Button>
          <span className={`text-sm font-semibold ${Math.abs(totalPct - 100) < 0.5 ? "text-[#00d4aa]" : "text-[#ff8c42]"}`}>
            Total: {totalPct.toFixed(0)}%
          </span>
        </div>
      </Card>

      {/* Holdings recognition */}
      {holdings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Holdings Recognized</CardTitle>
          </CardHeader>
          <div className="space-y-2">
            {holdings.map((h) => (
              <div key={h.ticker} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#4f9dff]">{h.ticker}</span>
                  <span className="text-[#8b9bb8] text-xs truncate max-w-[200px]">{h.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="default">{ASSET_CLASS_LABELS[h.assetClass]}</Badge>
                  {h.expenseRatio !== undefined && (
                    <span className="text-xs text-[#8b9bb8]">{(h.expenseRatio * 100).toFixed(3)}% ER</span>
                  )}
                  <span className="text-[#f0f4ff] font-semibold w-10 text-right">{formatPercent(h.percentage, 0)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Allocation charts */}
      {pieData.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Your Allocation</CardTitle>
            </CardHeader>
            <AllocationChart data={pieData} />
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Suggested ({targetRisk.charAt(0).toUpperCase() + targetRisk.slice(1)})</CardTitle>
              <div className="flex gap-1 mt-2 flex-wrap">
                {(["conservative","moderate","growth","aggressive"] as const).map((r) => (
                  <button key={r} onClick={() => setTargetRisk(r)}
                    className={`text-xs px-2 py-1 rounded-lg transition-colors ${targetRisk === r ? "bg-[#4f9dff] text-white" : "bg-[#2a3050] text-[#8b9bb8] hover:bg-[#3a4060]"}`}>
                    {r.charAt(0).toUpperCase() + r.slice(1)}
                  </button>
                ))}
              </div>
            </CardHeader>
            <AllocationChart data={suggestedData} />
          </Card>
        </div>
      )}

      {/* Insights */}
      {(insights.length > 0 || concentrationRisks.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>Educational Insights</CardTitle>
            <CardDescription>Based on your entered allocation — for learning purposes only</CardDescription>
          </CardHeader>
          <div className="space-y-3">
            {concentrationRisks.map((r, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                className="flex gap-3 p-3 rounded-xl bg-[#3d2800] border border-[#ff8c42]/20">
                <span className="text-lg">⚠️</span>
                <p className="text-sm text-[#8b9bb8]">{r}</p>
              </motion.div>
            ))}
            {insights.map((ins, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: (concentrationRisks.length + i) * 0.1 }}
                className="flex gap-3 p-3 rounded-xl bg-[#0d1a2e] border border-[#4f9dff]/20">
                <span className="text-lg">💡</span>
                <p className="text-sm text-[#8b9bb8]">{ins}</p>
              </motion.div>
            ))}
          </div>
        </Card>
      )}

      <p className="text-xs text-center text-[#4a5568] italic px-4">
        Portfolio analysis is for educational purposes only. This does not constitute investment advice. Consult a licensed financial advisor before making investment decisions.
      </p>
    </div>
  )
}

function AllocationChart({ data }: { data: { name: string; value: number; color: string }[] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={80}
          paddingAngle={2} dataKey="value">
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ background: "#1a1f2e", border: "1px solid #2a3050", borderRadius: 12, color: "#f0f4ff" }}
          formatter={(v) => [`${v}%`, ""]}
        />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: "#8b9bb8" }} />
      </PieChart>
    </ResponsiveContainer>
  )
}
