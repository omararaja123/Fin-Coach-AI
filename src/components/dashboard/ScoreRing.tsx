"use client"

import { useEffect, useRef, useState } from "react"
import { motion } from "framer-motion"
import { LetterGrade } from "@/lib/types"

const GRADE_COLORS: Record<string, string> = {
  "A+": "#00d4aa", "A": "#00d4aa", "A-": "#4ade80",
  "B+": "#a3e635", "B": "#facc15", "B-": "#fb923c",
  "C+": "#f97316", "C": "#f97316", "C-": "#ef4444",
  "D": "#ef4444", "F": "#dc2626",
}

interface ScoreRingProps {
  score: number
  grade: LetterGrade
  size?: number
  animate?: boolean
}

export function ScoreRing({ score, grade, size = 200, animate = true }: ScoreRingProps) {
  const [displayScore, setDisplayScore] = useState(animate ? 0 : score)
  const radius = (size - 24) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (displayScore / 100) * circumference
  const color = GRADE_COLORS[grade] ?? "#4f9dff"

  useEffect(() => {
    if (!animate) return
    let start: number | null = null
    const duration = 1500
    function step(ts: number) {
      if (!start) start = ts
      const progress = Math.min((ts - start) / duration, 1)
      const ease = 1 - Math.pow(1 - progress, 3)
      setDisplayScore(Math.round(ease * score))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [score, animate])

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="#2a3050" strokeWidth={12}
        />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke={color} strokeWidth={12}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: [0.34, 1.56, 0.64, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-black" style={{ color }}>{displayScore}</span>
        <span className="text-xl font-bold text-[#8b9bb8]">/ 100</span>
        <span className="text-2xl font-black mt-1" style={{ color }}>{grade}</span>
      </div>
    </div>
  )
}
