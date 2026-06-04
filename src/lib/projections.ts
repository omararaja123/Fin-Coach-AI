import { UserProfile, WealthProjection, ProjectionPoint } from "./types"
import { getTotalIncome } from "./scoring"

const MARKET_RETURN = 0.08
const INFLATION = 0.03

export interface ProjectionInputs {
  startBalance: number
  monthlyContribution: number
  retirementAge: number
  toAge: number
}

export function getProjectionInputs(profile: UserProfile): ProjectionInputs {
  const retirementAge = profile.targetRetirementAge ?? 65
  const investableAssets =
    profile.taxableBrokerage + profile.rothIRA + profile.traditional401k
  const monthlyDCA = profile.monthlyDCA.reduce((s, p) => s + p.monthlyAmount, 0)
  const monthly401k =
    (profile.primaryIncome.baseSalary * profile.annual401kContributionRate) / 12
  const spouseMonthly =
    ((profile.spouseIncome?.baseSalary ?? 0) * profile.annual401kContributionRate) / 12
  const monthlyRoth = profile.annualRothContribution / 12
  return {
    startBalance: investableAssets,
    monthlyContribution: monthlyDCA + monthly401k + spouseMonthly + monthlyRoth,
    retirementAge,
    toAge: Math.max(retirementAge, profile.age + 30),
  }
}

// Exported so the simulator can rebuild with custom rate / extra contributions
export function buildProjectionPoints(
  startBalance: number,
  monthlyContribution: number,
  annualReturn: number,
  fromAge: number,
  toAge: number,
  annualContributionGrowth = 0.03
): ProjectionPoint[] {
  const currentYear = new Date().getFullYear()

  // "Today" anchor — current balance before any compounding
  const points: ProjectionPoint[] = [
    {
      age: fromAge,
      year: currentYear,
      balance: Math.round(startBalance),
      contributions: 0,
      growth: 0,
    },
  ]

  let balance = startBalance
  let contribution = monthlyContribution

  for (let age = fromAge + 1; age <= toAge; age++) {
    const yearContributions = contribution * 12
    const yearGrowth = (balance + yearContributions / 2) * annualReturn
    balance = balance + yearContributions + yearGrowth
    contribution *= 1 + annualContributionGrowth
    points.push({
      age,
      year: currentYear + (age - fromAge),
      balance: Math.round(balance),
      contributions: Math.round(yearContributions),
      growth: Math.round(yearGrowth),
    })
  }

  return points
}

export function calculateProjections(profile: UserProfile): WealthProjection {
  const totalIncome = getTotalIncome(profile)
  const inputs = getProjectionInputs(profile)
  const { startBalance, monthlyContribution, retirementAge, toAge } = inputs

  const currentPath = buildProjectionPoints(
    startBalance,
    monthlyContribution,
    MARKET_RETURN,
    profile.age,
    toAge
  )

  // Optimized: deploy excess cash above 6-month emergency fund
  const monthlyExpenses = (profile.primaryIncome.baseSalary / 12) * 0.7
  const excessCash = Math.max(profile.cashAndHYSA - monthlyExpenses * 6, 0)
  const extraMonthly = excessCash > 0 ? excessCash / 24 : 0

  const optimizedPath = buildProjectionPoints(
    startBalance + excessCash * 0.5,
    monthlyContribution + extraMonthly,
    MARKET_RETURN,
    profile.age,
    toAge
  )

  // Opportunity cost: what if they had started 5 years earlier?
  const delayYears = 5
  const withDelay = buildProjectionPoints(startBalance, monthlyContribution, MARKET_RETURN, profile.age, toAge)
  const withoutDelay = buildProjectionPoints(
    startBalance,
    monthlyContribution,
    MARKET_RETURN,
    profile.age - delayYears,
    toAge
  )
  const amountLost = Math.max(
    (withoutDelay.at(-1)?.balance ?? 0) - (withDelay.at(-1)?.balance ?? 0),
    0
  )

  const projectedAtRetirement =
    currentPath.find((p) => p.age === retirementAge)?.balance ??
    currentPath.at(-1)?.balance ?? 0
  const targetAtRetirement = totalIncome * 0.7 * 25
  const monthlyNeeded = Math.max(
    0,
    ((targetAtRetirement - projectedAtRetirement) /
      ((retirementAge - profile.age) * 12)) *
      (1 + INFLATION)
  )

  return {
    currentPath,
    optimizedPath,
    opportunityCost: {
      delayYears,
      amountLost: Math.round(amountLost),
      description: `Starting ${delayYears} years earlier could mean ~$${Math.round(amountLost / 1_000)}K more by retirement`,
    },
    retirementReadiness: {
      projectedAtRetirement: Math.round(projectedAtRetirement),
      targetAtRetirement: Math.round(targetAtRetirement),
      onTrack: projectedAtRetirement >= targetAtRetirement * 0.8,
      monthlyNeeded: Math.round(monthlyNeeded),
    },
  }
}
