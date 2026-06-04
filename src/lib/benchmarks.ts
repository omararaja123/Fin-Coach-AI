// Static benchmark data from public sources:
// Federal Reserve Survey of Consumer Finances (2022)
// Vanguard "How America Saves" 2023
// Fidelity Retirement Savings Guidelines
// BLS Consumer Expenditure Survey

export interface PeerBenchmark {
  ageMin: number
  ageMax: number
  incomeMin: number
  incomeMax: number
  label: string
  medianNetWorth: number
  medianRetirementBalance: number
  median401kBalance: number
  medianSavingsRate: number
  medianEmergencyMonths: number
  medianDTI: number
}

export const PEER_BENCHMARKS: PeerBenchmark[] = [
  {
    ageMin: 22, ageMax: 27,
    incomeMin: 40_000, incomeMax: 100_000,
    label: "young professionals aged 22–27",
    medianNetWorth: 18_000,
    medianRetirementBalance: 12_000,
    median401kBalance: 11_000,
    medianSavingsRate: 0.06,
    medianEmergencyMonths: 1.5,
    medianDTI: 0.18,
  },
  {
    ageMin: 28, ageMax: 34,
    incomeMin: 60_000, incomeMax: 150_000,
    label: "professionals aged 28–34",
    medianNetWorth: 76_000,
    medianRetirementBalance: 36_000,
    median401kBalance: 38_000,
    medianSavingsRate: 0.08,
    medianEmergencyMonths: 2.5,
    medianDTI: 0.22,
  },
  {
    ageMin: 28, ageMax: 34,
    incomeMin: 150_000, incomeMax: 999_999,
    label: "high-earning professionals aged 28–34",
    medianNetWorth: 210_000,
    medianRetirementBalance: 95_000,
    median401kBalance: 88_000,
    medianSavingsRate: 0.13,
    medianEmergencyMonths: 4,
    medianDTI: 0.15,
  },
  {
    ageMin: 35, ageMax: 44,
    incomeMin: 60_000, incomeMax: 150_000,
    label: "professionals aged 35–44",
    medianNetWorth: 135_000,
    medianRetirementBalance: 87_000,
    median401kBalance: 97_000,
    medianSavingsRate: 0.09,
    medianEmergencyMonths: 3,
    medianDTI: 0.28,
  },
  {
    ageMin: 35, ageMax: 44,
    incomeMin: 150_000, incomeMax: 999_999,
    label: "high-earning professionals aged 35–44",
    medianNetWorth: 420_000,
    medianRetirementBalance: 225_000,
    median401kBalance: 210_000,
    medianSavingsRate: 0.15,
    medianEmergencyMonths: 5,
    medianDTI: 0.18,
  },
  {
    ageMin: 45, ageMax: 54,
    incomeMin: 60_000, incomeMax: 999_999,
    label: "professionals aged 45–54",
    medianNetWorth: 247_000,
    medianRetirementBalance: 185_000,
    median401kBalance: 179_000,
    medianSavingsRate: 0.10,
    medianEmergencyMonths: 3.5,
    medianDTI: 0.25,
  },
]

export function getPeerBenchmark(age: number, annualIncome: number): PeerBenchmark {
  const match = PEER_BENCHMARKS.find(
    (b) => age >= b.ageMin && age <= b.ageMax && annualIncome >= b.incomeMin && annualIncome <= b.incomeMax
  )
  return match ?? PEER_BENCHMARKS[1]
}

// Fidelity retirement savings multipliers by age
export const FIDELITY_RETIREMENT_MULTIPLIERS: Record<number, number> = {
  30: 1,
  35: 2,
  40: 3,
  45: 4,
  50: 6,
  55: 7,
  60: 8,
  67: 10,
}

export function getFidelityTarget(age: number, salary: number): number {
  const ages = Object.keys(FIDELITY_RETIREMENT_MULTIPLIERS).map(Number).sort((a, b) => a - b)
  const closest = ages.reduce((prev, curr) => (Math.abs(curr - age) < Math.abs(prev - age) ? curr : prev))
  return salary * FIDELITY_RETIREMENT_MULTIPLIERS[closest]
}

// ETF reference data for portfolio analyzer
export const ETF_DATABASE: Record<string, { name: string; assetClass: import("./types").AssetClass; expenseRatio: number }> = {
  VOO:  { name: "Vanguard S&P 500 ETF",            assetClass: "us_equity",    expenseRatio: 0.0003 },
  VTI:  { name: "Vanguard Total Stock Market ETF",  assetClass: "us_equity",    expenseRatio: 0.0003 },
  VGT:  { name: "Vanguard Information Technology",  assetClass: "us_equity",    expenseRatio: 0.0010 },
  VXUS: { name: "Vanguard Total Intl Stock ETF",    assetClass: "intl_equity",  expenseRatio: 0.0007 },
  BND:  { name: "Vanguard Total Bond Market ETF",   assetClass: "bonds",        expenseRatio: 0.0003 },
  VNQ:  { name: "Vanguard Real Estate ETF",         assetClass: "real_estate",  expenseRatio: 0.0012 },
  SCHD: { name: "Schwab US Dividend Equity ETF",    assetClass: "us_equity",    expenseRatio: 0.0006 },
  QQQ:  { name: "Invesco QQQ Trust (Nasdaq-100)",   assetClass: "us_equity",    expenseRatio: 0.0020 },
  IVV:  { name: "iShares Core S&P 500 ETF",        assetClass: "us_equity",    expenseRatio: 0.0003 },
  IEMG: { name: "iShares Core MSCI EM IMI ETF",    assetClass: "intl_equity",  expenseRatio: 0.0009 },
  AGG:  { name: "iShares Core US Aggregate Bond",  assetClass: "bonds",        expenseRatio: 0.0003 },
  VZ:   { name: "Verizon Communications",           assetClass: "us_equity",    expenseRatio: 0 },
  AAPL: { name: "Apple Inc.",                       assetClass: "us_equity",    expenseRatio: 0 },
  MSFT: { name: "Microsoft Corporation",            assetClass: "us_equity",    expenseRatio: 0 },
  VIGAX:{ name: "Vanguard Growth Index Adm",        assetClass: "us_equity",    expenseRatio: 0.0005 },
  VTSAX:{ name: "Vanguard Total Stock Mkt Adm",    assetClass: "us_equity",    expenseRatio: 0.0004 },
  FXAIX:{ name: "Fidelity 500 Index Fund",         assetClass: "us_equity",    expenseRatio: 0.00015 },
}
