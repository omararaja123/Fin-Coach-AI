import { UserProfile, FinancialHealthScore, LetterGrade, CategoryScore } from "./types"
import { getPeerBenchmark, getFidelityTarget } from "./benchmarks"

function toGrade(score: number): LetterGrade {
  if (score >= 97) return "A+"
  if (score >= 93) return "A"
  if (score >= 90) return "A-"
  if (score >= 87) return "B+"
  if (score >= 83) return "B"
  if (score >= 80) return "B-"
  if (score >= 77) return "C+"
  if (score >= 73) return "C"
  if (score >= 70) return "C-"
  if (score >= 60) return "D"
  return "F"
}

function clamp(value: number, min = 0, max = 100): number {
  return Math.min(Math.max(value, min), max)
}

export function getTotalIncome(profile: UserProfile): number {
  const primary = profile.primaryIncome.baseSalary
  const primaryBonus = profile.primaryIncome.bonus
    ? profile.primaryIncome.bonus.type === "percentage"
      ? profile.primaryIncome.baseSalary * profile.primaryIncome.bonus.value
      : profile.primaryIncome.bonus.value
    : 0
  const rsu = profile.primaryIncome.equityComp?.annualGrantValue ?? 0
  const spouse = profile.spouseIncome?.baseSalary ?? 0
  const spouseBonus = profile.spouseIncome?.bonus
    ? profile.spouseIncome.bonus.type === "percentage"
      ? (profile.spouseIncome.baseSalary ?? 0) * profile.spouseIncome.bonus.value
      : profile.spouseIncome.bonus.value
    : 0
  const rentalNet = profile.properties
    .filter((p) => p.type === "rental")
    .reduce((sum, p) => sum + ((p.monthlyRentalIncome ?? 0) - p.monthlyPayment) * 12, 0)

  return primary + primaryBonus + rsu + spouse + spouseBonus + rentalNet
}

export function getNetWorth(profile: UserProfile): number {
  const assets =
    profile.cashAndHYSA +
    profile.taxableBrokerage +
    profile.rothIRA +
    profile.traditional401k +
    (profile.hsa ?? 0) +
    (profile.stockOptions ?? 0) +
    (profile.crypto ?? 0) +
    (profile.otherAssets ?? 0) +
    profile.properties.reduce((sum, p) => sum + p.currentValue, 0)

  const liabilities =
    profile.creditCardDebt +
    profile.studentLoanDebt +
    profile.carLoanDebt +
    profile.otherDebt +
    profile.properties.reduce((sum, p) => sum + p.mortgageBalance, 0)

  return assets - liabilities
}

function getTotalMonthlyDebtPayments(profile: UserProfile): number {
  const nonMortgage =
    (profile.creditCardDebt > 0 ? profile.creditCardDebt * 0.03 : 0) +
    (profile.studentLoanDebt > 0 ? profile.studentLoanDebt * 0.01 : 0) +
    (profile.carLoanDebt > 0 ? profile.carLoanDebt * 0.02 : 0)
  const mortgages = profile.properties
    .filter((p) => p.type === "primary")
    .reduce((sum, p) => sum + p.monthlyPayment, 0)
  return nonMortgage + mortgages
}

function scoreEmergencyFund(profile: UserProfile): CategoryScore {
  const monthlyExpenses = profile.primaryIncome.baseSalary / 12 * 0.7
  const months = profile.cashAndHYSA / Math.max(monthlyExpenses, 1)
  const score = clamp(months <= 1 ? 20 : months <= 2 ? 40 : months <= 3 ? 65 : months <= 6 ? 90 : months <= 9 ? 100 : 80)
  return {
    score,
    grade: toGrade(score),
    label: "Emergency Fund",
    weight: 0.20,
    feedback:
      months < 3
        ? `You have ~${months.toFixed(1)} months covered. Target is 3–6 months of expenses.`
        : months > 9
        ? `You have ${months.toFixed(0)}+ months in cash. Strong safety net, but consider investing the excess.`
        : `You have ${months.toFixed(1)} months covered — right in the target range.`,
    benchmark: "Target: 3–6 months of take-home expenses in a high-yield savings account",
  }
}

function scoreRetirementReadiness(profile: UserProfile, totalIncome: number): CategoryScore {
  const retirementBalance = profile.rothIRA + profile.traditional401k + (profile.hsa ?? 0)
  const fidelityTarget = getFidelityTarget(profile.age, profile.primaryIncome.baseSalary)
  const ratio = retirementBalance / Math.max(fidelityTarget, 1)
  const savingsRate = profile.annual401kContributionRate
  const rothAnnual = profile.annualRothContribution / totalIncome
  const totalRetirementRate = savingsRate + rothAnnual

  let score = clamp(
    ratio < 0.5 ? ratio * 80
    : ratio < 0.75 ? 50 + (ratio - 0.5) * 80
    : ratio < 1.0 ? 70 + (ratio - 0.75) * 80
    : ratio < 1.5 ? 90 + (ratio - 1) * 20
    : 100
  )
  if (totalRetirementRate >= 0.15) score = Math.min(score + 5, 100)

  return {
    score,
    grade: toGrade(score),
    label: "Retirement Readiness",
    weight: 0.25,
    feedback:
      ratio >= 1.0
        ? `Your retirement balance exceeds Fidelity's ${profile.age}-year milestone target. Excellent progress.`
        : `Your retirement balance is at ${Math.round(ratio * 100)}% of the Fidelity age-${profile.age} target. ${ratio < 0.75 ? "Consider increasing contributions." : "Good progress — keep it up."}`,
    benchmark: `Fidelity guideline: ${getFidelityMultiplierLabel(profile.age)}× your salary by age ${profile.age}. Target: ~$${Math.round(fidelityTarget / 1000)}K`,
  }
}

function getFidelityMultiplierLabel(age: number): string {
  if (age < 32) return "1"
  if (age < 37) return "2"
  if (age < 42) return "3"
  if (age < 47) return "4"
  if (age < 52) return "6"
  if (age < 57) return "7"
  if (age < 62) return "8"
  return "10"
}

function scoreDebtManagement(profile: UserProfile, totalIncome: number): CategoryScore {
  const monthlyGross = totalIncome / 12
  const monthlyDebt = getTotalMonthlyDebtPayments(profile)
  const dti = monthlyDebt / Math.max(monthlyGross, 1)
  const ccDebt = profile.creditCardDebt
  const score = clamp(
    ccDebt > 5000 ? Math.max(0, 60 - ccDebt / 1000)
    : dti > 0.5 ? 10
    : dti > 0.36 ? 30
    : dti > 0.28 ? 55
    : dti > 0.15 ? 75
    : dti > 0.08 ? 90
    : 100
  )
  return {
    score,
    grade: toGrade(score),
    label: "Debt Management",
    weight: 0.20,
    feedback:
      ccDebt > 5000
        ? `You have $${ccDebt.toLocaleString()} in credit card debt. Paying this off is typically the highest-return action available.`
        : dti < 0.15
        ? `Your debt-to-income ratio is ${Math.round(dti * 100)}% — well within healthy range (under 36%).`
        : `Your DTI is ${Math.round(dti * 100)}%. ${dti > 0.36 ? "This is above the standard 36% threshold." : "Manageable, but monitor carefully."}`,
    benchmark: "Healthy DTI: under 36% (including mortgage). Under 15% (excluding mortgage) is excellent.",
  }
}

function scoreSavingsRate(profile: UserProfile, totalIncome: number): CategoryScore {
  const monthlyDCA = profile.monthlyDCA.reduce((s, p) => s + p.monthlyAmount, 0)
  const annual401k = profile.primaryIncome.baseSalary * profile.annual401kContributionRate
  const spouseAnnual = (profile.spouseIncome?.baseSalary ?? 0) * profile.annual401kContributionRate
  const totalAnnualSavings = monthlyDCA * 12 + profile.annualRothContribution + annual401k + spouseAnnual
  const rate = totalAnnualSavings / Math.max(totalIncome, 1)
  const score = clamp(
    rate < 0.05 ? rate * 200
    : rate < 0.10 ? 20 + (rate - 0.05) * 600
    : rate < 0.15 ? 50 + (rate - 0.10) * 700
    : rate < 0.20 ? 85 + (rate - 0.15) * 200
    : 95 + Math.min((rate - 0.20) * 50, 5)
  )
  return {
    score,
    grade: toGrade(score),
    label: "Savings Rate",
    weight: 0.15,
    feedback:
      rate >= 0.20
        ? `You're saving ~${Math.round(rate * 100)}% of income — well above the 15–20% recommended target.`
        : rate >= 0.15
        ? `Your savings rate of ~${Math.round(rate * 100)}% meets the recommended 15–20% target.`
        : `Your effective savings rate is ~${Math.round(rate * 100)}%. Increasing toward 15–20% accelerates wealth-building significantly.`,
    benchmark: "Target: save 15–20% of gross household income across all accounts (401k, IRA, taxable).",
  }
}

function scoreInvestmentDiversification(profile: UserProfile): CategoryScore {
  const total =
    profile.taxableBrokerage +
    profile.rothIRA +
    profile.traditional401k +
    (profile.stockOptions ?? 0) +
    (profile.crypto ?? 0)
  if (total < 1000) {
    return { score: 40, grade: "C", label: "Investment Diversification", weight: 0.10,
      feedback: "Start building your investment portfolio — even small, consistent contributions compound significantly over time.",
      benchmark: "A well-diversified portfolio covers US equity, international equity, bonds, with no single position over 25%." }
  }

  const vgtLikely = profile.monthlyDCA.some((p) => p.ticker === "VGT")
  const hasIntl = profile.monthlyDCA.some((p) => ["VXUS", "IEMG"].includes(p.ticker))
  const employerConcentration = (profile.stockOptions ?? 0) / total
  const cryptoConcentration = (profile.crypto ?? 0) / total
  const hasBroadMarket = profile.monthlyDCA.some((p) => ["VOO", "VTI", "IVV", "FXAIX", "VTSAX"].includes(p.ticker))

  let score = 75
  if (hasBroadMarket) score += 10
  if (hasIntl) score += 8
  if (vgtLikely && !hasIntl) score -= 10
  if (employerConcentration > 0.10) score -= 12
  if (cryptoConcentration > 0.05) score -= 5

  return {
    score: clamp(score),
    grade: toGrade(clamp(score)),
    label: "Investment Diversification",
    weight: 0.10,
    feedback:
      vgtLikely && !hasIntl
        ? "Your DCA is concentrated in VGT (100% US tech). Consider adding international exposure (e.g., VXUS) for broader diversification."
        : employerConcentration > 0.10
        ? `~${Math.round(employerConcentration * 100)}% of your portfolio is in employer equity. Standard guidance suggests keeping this under 10%.`
        : "Your portfolio shows solid diversification across asset classes.",
    benchmark: "Target: no single stock/sector over 25% of portfolio. Include international equity (20–30% of equity).",
  }
}

function scoreCashEfficiency(profile: UserProfile, totalIncome: number): CategoryScore {
  const monthlyExpenses = profile.primaryIncome.baseSalary / 12 * 0.7
  const targetEmergencyFund = monthlyExpenses * 6
  const excessCash = Math.max(profile.cashAndHYSA - targetEmergencyFund, 0)
  const excessRatio = excessCash / Math.max(totalIncome, 1)

  const score = clamp(
    excessRatio > 0.5 ? 40
    : excessRatio > 0.25 ? 60
    : excessRatio > 0.10 ? 80
    : 95
  )

  return {
    score,
    grade: toGrade(score),
    label: "Cash Efficiency",
    weight: 0.10,
    feedback:
      excessCash > 10_000
        ? `You may be holding ~$${Math.round(excessCash / 1000)}K above your emergency fund target. Every $10K uninvested for 10 years at 8% represents ~$21.6K in foregone growth.`
        : "Your cash position appears well-calibrated relative to your income and emergency needs.",
    benchmark: "Keep 3–6 months of expenses in HYSA. Invest surplus beyond that to avoid cash drag.",
  }
}

export function calculateFinancialHealth(profile: UserProfile): FinancialHealthScore {
  const totalIncome = getTotalIncome(profile)
  const netWorth = getNetWorth(profile)
  const peer = getPeerBenchmark(profile.age, totalIncome)

  const categories = {
    emergencyFund: scoreEmergencyFund(profile),
    retirementReadiness: scoreRetirementReadiness(profile, totalIncome),
    debtManagement: scoreDebtManagement(profile, totalIncome),
    savingsRate: scoreSavingsRate(profile, totalIncome),
    investmentDiversification: scoreInvestmentDiversification(profile),
    cashEfficiency: scoreCashEfficiency(profile, totalIncome),
  }

  const overall = clamp(
    Object.values(categories).reduce((sum, cat) => sum + cat.score * cat.weight, 0)
  )

  // Peer percentile: rough estimate based on net worth vs median
  const nwRatio = netWorth / Math.max(peer.medianNetWorth, 1)
  const peerPercentile = clamp(
    nwRatio < 0.5 ? 20
    : nwRatio < 1.0 ? 35 + (nwRatio - 0.5) * 50
    : nwRatio < 2.0 ? 60 + (nwRatio - 1.0) * 20
    : nwRatio < 5.0 ? 80 + (nwRatio - 2.0) * 5
    : 97
  )

  const strengths: string[] = []
  const gaps: string[] = []
  Object.entries(categories).forEach(([, cat]) => {
    if (cat.score >= 85) strengths.push(cat.label)
    else if (cat.score < 65) gaps.push(cat.label)
  })

  const roundedOverall = Math.round(overall)
  return {
    overall: roundedOverall,
    grade: toGrade(roundedOverall),
    categories,
    peerPercentile: Math.round(peerPercentile),
    peerGroup: peer.label,
    strengths,
    gaps,
    netWorth,
    totalIncome,
  }
}
