"use client"

import { useState, useCallback } from "react"
import { motion } from "framer-motion"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { WealthProjection, UserProfile } from "@/lib/types"
import { formatCurrency } from "@/lib/utils"
import { buildProjectionPoints, getProjectionInputs } from "@/lib/projections"
import { Calculator, RefreshCw } from "lucide-react"

interface SimulatorProps {
  projection: WealthProjection
  profile: UserProfile
}

interface ChartDataPoint {
  age: number
  "Current Path": number
  "Adjusted Path"?: number
}

function buildChartData(
  profile: UserProfile,
  extraMonthly: number,
  returnRate: number
): ChartDataPoint[] {
  const { startBalance, monthlyContribution, toAge } = getProjectionInputs(profile)

  const basePath = buildProjectionPoints(
    startBalance,
    monthlyContribution,
    0.08, // base always at 8% so user can compare
    profile.age,
    toAge
  )

  const adjusted =
    extraMonthly > 0 || returnRate !== 8
      ? buildProjectionPoints(
          startBalance,
          monthlyContribution + extraMonthly,
          returnRate / 100,
          profile.age,
          toAge
        )
      : null

  return basePath
    .filter((_, i) => i % 2 === 0)
    .map((point, i) => {
      const adjPoint = adjusted ? adjusted.filter((_, j) => j % 2 === 0)[i] : null
      return {
        age: point.age,
        "Current Path": Math.round(point.balance / 1_000),
        ...(adjPoint ? { "Adjusted Path": Math.round(adjPoint.balance / 1_000) } : {}),
      }
    })
}

export function WealthSimulator({ projection, profile }: SimulatorProps) {
  const [pendingExtra, setPendingExtra] = useState(0)
  const [pendingReturn, setPendingReturn] = useState(8)
  const [activeExtra, setActiveExtra] = useState(0)
  const [activeReturn, setActiveReturn] = useState(8)
  const [hasPendingChange, setHasPendingChange] = useState(false)

  const chartData = buildChartData(profile, activeExtra, activeReturn)

  const retirementData = projection.retirementReadiness
  const oppCost = projection.opportunityCost

  const retirementTarget = Math.round(retirementData.targetAtRetirement / 1_000)

  function handleCalculate() {
    setActiveExtra(pendingExtra)
    setActiveReturn(pendingReturn)
    setHasPendingChange(false)
  }

  function handleSliderChange(field: "extra" | "return", value: number) {
    if (field === "extra") setPendingExtra(value)
    else setPendingReturn(value)
    setHasPendingChange(true)
  }

  // Stats for adjusted path at retirement
  const { retirementAge, toAge } = getProjectionInputs(profile)
  const { startBalance, monthlyContribution } = getProjectionInputs(profile)

  const adjustedAtRetirement = (() => {
    if (activeExtra === 0 && activeReturn === 8) return null
    const path = buildProjectionPoints(
      startBalance,
      monthlyContribution + activeExtra,
      activeReturn / 100,
      profile.age,
      toAge
    )
    return path.find((p) => p.age === retirementAge)?.balance ?? path.at(-1)?.balance ?? 0
  })()

  return (
    <div className="space-y-6">
      {/* Retirement readiness banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl p-5 border ${
          retirementData.onTrack
            ? "bg-[#003d30] border-[#00d4aa]/30"
            : "bg-[#3d0015] border-[#ff4d6d]/30"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#8b9bb8]">Projected at Retirement (age {retirementData.onTrack || true ? retirementAge : retirementAge})</p>
            <p className="text-3xl font-black text-[#f0f4ff] mt-1">
              {formatCurrency(retirementData.projectedAtRetirement, true)}
            </p>
            <p className="text-sm text-[#8b9bb8] mt-1">
              Target: {formatCurrency(retirementData.targetAtRetirement, true)}{" "}
              <span className="text-xs">(25× expected annual expenses)</span>
            </p>
          </div>
          <div className="text-center sm:text-right">
            {retirementData.onTrack ? (
              <div>
                <div className="text-3xl">✅</div>
                <p className="text-sm font-semibold text-[#00d4aa] mt-1">On Track</p>
              </div>
            ) : (
              <div>
                <p className="text-sm font-semibold text-[#ff4d6d]">Funding gap</p>
                <p className="text-2xl font-bold text-[#ff8c42]">
                  +{formatCurrency(retirementData.monthlyNeeded, true)}/mo
                </p>
                <p className="text-xs text-[#8b9bb8]">needed to close the gap</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Opportunity cost */}
      <Card className="border-[#9b6dff]/30 bg-gradient-to-br from-[#150d2e] to-[#1a1f2e]">
        <CardHeader>
          <CardTitle className="text-[#9b6dff]">⏰ The Cost of Waiting</CardTitle>
          <CardDescription>What starting {oppCost.delayYears} years earlier would have meant</CardDescription>
        </CardHeader>
        <p className="text-3xl font-black text-[#9b6dff]">
          {formatCurrency(oppCost.amountLost, true)}
        </p>
        <p className="text-sm text-[#8b9bb8] mt-1">{oppCost.description}</p>
      </Card>

      {/* Interactive chart */}
      <Card>
        <CardHeader>
          <CardTitle>Wealth Projection</CardTitle>
          <CardDescription>
            Starting from your current investable balance of{" "}
            <span className="text-[#4f9dff] font-semibold">
              {formatCurrency(startBalance, true)}
            </span>
            . Values in $K.
          </CardDescription>
        </CardHeader>

        {/* Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-2 p-4 rounded-xl border border-[#2a3050] bg-[#0f1117]">
          <div>
            <div className="flex justify-between text-xs text-[#8b9bb8] mb-1.5">
              <span>Extra monthly savings</span>
              <span className="font-semibold text-[#4f9dff]">
                {pendingExtra === 0 ? "None" : `+${formatCurrency(pendingExtra)}/mo`}
              </span>
            </div>
            <input
              type="range" min={0} max={5000} step={100} value={pendingExtra}
              onChange={(e) => handleSliderChange("extra", Number(e.target.value))}
              className="w-full accent-[#4f9dff] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#4a5568] mt-0.5">
              <span>$0</span><span>$5,000/mo</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs text-[#8b9bb8] mb-1.5">
              <span>Assumed annual return</span>
              <span className="font-semibold text-[#00d4aa]">{pendingReturn}%</span>
            </div>
            <input
              type="range" min={4} max={12} step={0.5} value={pendingReturn}
              onChange={(e) => handleSliderChange("return", Number(e.target.value))}
              className="w-full accent-[#00d4aa] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#4a5568] mt-0.5">
              <span>4%</span><span>12%</span>
            </div>
          </div>
        </div>

        {/* Calculate button */}
        <div className="flex items-center gap-3 mb-5">
          <Button
            onClick={handleCalculate}
            disabled={!hasPendingChange}
            className={`gap-2 transition-all ${hasPendingChange ? "animate-pulse" : ""}`}
          >
            <Calculator size={15} />
            {hasPendingChange ? "Recalculate Projection" : "Projection Up to Date"}
          </Button>

          {(activeExtra > 0 || activeReturn !== 8) && (
            <button
              onClick={() => {
                setPendingExtra(0)
                setPendingReturn(8)
                setActiveExtra(0)
                setActiveReturn(8)
                setHasPendingChange(false)
              }}
              className="text-xs text-[#8b9bb8] hover:text-[#f0f4ff] flex items-center gap-1 transition-colors"
            >
              <RefreshCw size={11} /> Reset to baseline
            </button>
          )}

          {adjustedAtRetirement !== null && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="ml-auto text-right"
            >
              <p className="text-xs text-[#8b9bb8]">Adjusted retirement balance</p>
              <p className="text-lg font-bold text-[#9b6dff]">
                {formatCurrency(adjustedAtRetirement, true)}
              </p>
            </motion.div>
          )}
        </div>

        {/* Chart */}
        <ResponsiveContainer width="100%" height={340}>
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="baseGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4f9dff" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#4f9dff" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="adjGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#9b6dff" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#9b6dff" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a3050" />
            <XAxis
              dataKey="age"
              tick={{ fill: "#8b9bb8", fontSize: 11 }}
              tickLine={false}
              label={{ value: "Age", fill: "#8b9bb8", fontSize: 11, position: "insideBottom", offset: -2 }}
            />
            <YAxis
              tick={{ fill: "#8b9bb8", fontSize: 11 }}
              tickLine={false}
              tickFormatter={(v) => v >= 1000 ? `$${(v / 1000).toFixed(0)}M` : `$${v}K`}
              domain={["auto", "auto"]}
              width={55}
            />
            <Tooltip
              contentStyle={{
                background: "#1a1f2e",
                border: "1px solid #2a3050",
                borderRadius: 12,
                color: "#f0f4ff",
              }}
              formatter={(v) => [
                typeof v === "number" && v >= 1000 ? `$${(v / 1000).toFixed(2)}M` : `$${v}K`,
                "",
              ]}
              labelFormatter={(age) => `Age ${age}`}
            />
            <Legend wrapperStyle={{ color: "#8b9bb8", fontSize: 12, paddingTop: 8 }} />

            {/* Retirement target reference line */}
            <ReferenceLine
              y={retirementTarget}
              stroke="#00d4aa"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{
                value: `Target ${formatCurrency(retirementData.targetAtRetirement, true)}`,
                fill: "#00d4aa",
                fontSize: 10,
                position: "insideTopRight",
              }}
            />

            <Area
              type="monotone"
              dataKey="Current Path"
              stroke="#4f9dff"
              fill="url(#baseGrad)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
            {chartData.some((d) => d["Adjusted Path"] !== undefined) && (
              <Area
                type="monotone"
                dataKey="Adjusted Path"
                stroke="#9b6dff"
                fill="url(#adjGrad)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>

        <p className="text-xs text-[#4a5568] mt-3 text-center italic">
          Educational projection only. Assumes consistent contributions and returns. Past performance does not guarantee future results.
        </p>
      </Card>
    </div>
  )
}
