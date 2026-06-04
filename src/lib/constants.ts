// 2026 IRS contribution limits
// Sources: IRS Rev. Proc. 2025-xx; SECURE 2.0 Act enhanced catch-up provisions

export const LIMITS_2026 = {
  // Roth / Traditional IRA
  IRA_UNDER_50: 7_500,
  IRA_CATCHUP_50_PLUS: 1_000,       // additional; total = 8,500 for 50+

  // 401(k) / 403(b) employee elective deferrals
  K401_UNDER_50: 24_500,
  K401_CATCHUP_50_59_AND_64_PLUS: 8_000,    // total 32,500
  K401_CATCHUP_60_TO_63: 11_250,             // "super catch-up" SECURE 2.0; total 35,750

  // Combined employer + employee (415 limit)
  K401_TOTAL_MAX: 72_000,

  // HSA (self-only / family)
  HSA_SELF: 4_300,
  HSA_FAMILY: 8_550,

  TAX_YEAR: 2026,
} as const

export function get401kLimit(age: number): { employee: number; label: string } {
  if (age >= 60 && age <= 63) {
    return {
      employee: LIMITS_2026.K401_UNDER_50 + LIMITS_2026.K401_CATCHUP_60_TO_63,
      label: `$${(LIMITS_2026.K401_UNDER_50 + LIMITS_2026.K401_CATCHUP_60_TO_63).toLocaleString()} (ages 60–63 super catch-up)`,
    }
  }
  if (age >= 50) {
    return {
      employee: LIMITS_2026.K401_UNDER_50 + LIMITS_2026.K401_CATCHUP_50_59_AND_64_PLUS,
      label: `$${(LIMITS_2026.K401_UNDER_50 + LIMITS_2026.K401_CATCHUP_50_59_AND_64_PLUS).toLocaleString()} (age 50+ catch-up)`,
    }
  }
  return {
    employee: LIMITS_2026.K401_UNDER_50,
    label: `$${LIMITS_2026.K401_UNDER_50.toLocaleString()}`,
  }
}

export function getIRALimit(age: number): number {
  return age >= 50
    ? LIMITS_2026.IRA_UNDER_50 + LIMITS_2026.IRA_CATCHUP_50_PLUS
    : LIMITS_2026.IRA_UNDER_50
}
