export type LetterGrade = "A+" | "A" | "A-" | "B+" | "B" | "B-" | "C+" | "C" | "C-" | "D" | "F"
export type RiskTolerance = "conservative" | "moderate" | "growth" | "aggressive"
export type PrimaryGoal = "retirement" | "financial_independence" | "home_purchase" | "wealth_accumulation"
export type MaritalStatus = "single" | "married" | "domestic_partner"
export type PropertyType = "primary" | "rental" | "vacation"
export type AssetClass = "us_equity" | "intl_equity" | "bonds" | "real_estate" | "cash" | "crypto" | "alternatives" | "other"
export type InputMode = "quick" | "detailed" | "sample"

export interface IncomeSource {
  baseSalary: number
  annualRaiseRate?: number
  bonus?: {
    type: "percentage" | "fixed"
    value: number
  }
  equityComp?: {
    type: "rsu" | "options" | "stock_grants"
    annualGrantValue: number
    vestingYears?: number
  }
}

export interface RealProperty {
  label: string
  type: PropertyType
  currentValue: number
  mortgageBalance: number
  interestRate: number
  monthlyPayment: number
  monthlyRentalIncome?: number
}

export interface DCAPosition {
  ticker: string
  monthlyAmount: number
}

export interface UserProfile {
  // Personal
  age: number
  maritalStatus: MaritalStatus
  numDependents: number

  // Income
  primaryIncome: IncomeSource
  spouseIncome?: IncomeSource

  // Liquid assets
  cashAndHYSA: number
  taxableBrokerage: number

  // Retirement
  rothIRA: number
  traditional401k: number
  hsa?: number

  // Other assets
  stockOptions?: number
  crypto?: number
  otherAssets?: number

  // Real estate
  properties: RealProperty[]

  // Contributions
  monthlyDCA: DCAPosition[]
  annualRothContribution: number
  annual401kContributionRate: number
  employerMatchRate?: number

  // Debt (non-mortgage)
  creditCardDebt: number
  studentLoanDebt: number
  carLoanDebt: number
  otherDebt: number

  // Goals & risk
  riskTolerance: RiskTolerance
  primaryGoal: PrimaryGoal
  targetRetirementAge?: number

  // Meta
  inputMode: InputMode
  personaId?: string
}

export interface CategoryScore {
  score: number
  grade: LetterGrade
  label: string
  feedback: string
  benchmark: string
  weight: number
}

export interface FinancialHealthScore {
  overall: number
  grade: LetterGrade
  categories: {
    emergencyFund: CategoryScore
    retirementReadiness: CategoryScore
    debtManagement: CategoryScore
    savingsRate: CategoryScore
    investmentDiversification: CategoryScore
    cashEfficiency: CategoryScore
  }
  peerPercentile: number
  peerGroup: string
  strengths: string[]
  gaps: string[]
  netWorth: number
  totalIncome: number
}

export interface ProjectionPoint {
  age: number
  year: number
  balance: number
  contributions: number
  growth: number
}

export interface WealthProjection {
  currentPath: ProjectionPoint[]
  optimizedPath: ProjectionPoint[]
  opportunityCost: {
    delayYears: number
    amountLost: number
    description: string
  }
  retirementReadiness: {
    projectedAtRetirement: number
    targetAtRetirement: number
    onTrack: boolean
    monthlyNeeded: number
  }
}

export interface PortfolioHolding {
  ticker: string
  name: string
  percentage: number
  assetClass: AssetClass
  expenseRatio?: number
}

export interface PortfolioAnalysis {
  holdings: PortfolioHolding[]
  assetAllocation: Record<AssetClass, number>
  diversificationScore: number
  concentrationRisks: string[]
  educationalInsights: string[]
  suggestedAllocation: {
    label: string
    allocation: Record<AssetClass, number>
  }
}
