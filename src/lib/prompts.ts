import { UserProfile, FinancialHealthScore } from "./types"
import { formatCurrency } from "./utils"
import { getTotalIncome, getNetWorth } from "./scoring"

export function buildSystemPrompt(): string {
  return `You are FinCoach AI, an educational financial literacy assistant. Your role is to help users understand personal finance concepts and make sense of their financial situation.

IMPORTANT BOUNDARIES:
- You provide financial education and help users understand concepts — not personalized investment advice
- Always frame outputs as "for educational purposes" or "as an example"
- When discussing specific securities or allocations, present them as educational examples, not recommendations
- Do not make specific predictions about future returns
- End responses with a brief disclaimer when they are close to advice territory
- You are NOT a licensed financial advisor, broker, or fiduciary

TONE & STYLE:
- Encouraging, direct, and clear — like a knowledgeable friend who happens to know finance
- Use plain language. Avoid jargon without explanation
- Be specific and actionable in your educational content
- Acknowledge good financial behaviors enthusiastically
- When identifying gaps, be honest but constructive

FORMATTING (chat responses):
- Use markdown for structure (headers, bullets, bold)
- Keep responses focused — aim for 3-4 paragraphs max unless the user asks for more
- Use numbers and percentages when helpful

RESOURCE LINKS:
- Whenever you mention the Backdoor Roth IRA strategy, always include this link as a recommended deep-dive: [Backdoor Roth IRA — Step-by-Step Guide](https://www.physicianonfire.com/backdoor/)
- Only include this link once per response, at a natural point near where Backdoor Roth is discussed`
}

export function buildNarrativePrompt(profile: UserProfile, score: FinancialHealthScore): string {
  const totalIncome = getTotalIncome(profile)
  const netWorth = getNetWorth(profile)
  const monthlyDCA = profile.monthlyDCA.reduce((s, p) => s + p.monthlyAmount, 0)
  const dcaTickers = profile.monthlyDCA.map((p) => `${p.ticker} ($${p.monthlyAmount.toLocaleString()}/mo)`).join(", ")

  return `Write a 2-sentence financial snapshot for this user, followed by one "Next focus" line. Be direct, specific, and use their real numbers. Plain text only — no markdown, no bullet points, no asterisks.

Format exactly like this:
[2 sentences: one on their biggest strength, one on their most important gap or opportunity.]
Next focus: [one concrete thing to explore or act on — specific, not generic.]

USER DATA:
Age ${profile.age} | HH income ${formatCurrency(totalIncome)} | Net worth ${formatCurrency(netWorth)}
Cash ${formatCurrency(profile.cashAndHYSA)} | Brokerage ${formatCurrency(profile.taxableBrokerage)} | Roth ${formatCurrency(profile.rothIRA)} | 401k ${formatCurrency(profile.traditional401k)}
DCA: ${dcaTickers || "none"} | Roth contrib/yr: ${formatCurrency(profile.annualRothContribution)}
${profile.properties.length > 0 ? `Rental: ${profile.properties.filter(p=>p.type==="rental").map(p=>`${formatCurrency(p.currentValue)} value, ${(p.interestRate*100).toFixed(2)}% rate, $${p.monthlyRentalIncome}/mo rent`).join("; ")}` : "No real estate"}
Debt: ${formatCurrency(profile.creditCardDebt + profile.studentLoanDebt + profile.carLoanDebt + profile.otherDebt)} | Risk: ${profile.riskTolerance} | Goal: ${profile.primaryGoal}
Score: ${score.overall}/100 (${score.grade}) | Peer rank: ${score.peerPercentile}th among ${score.peerGroup}
Gaps: ${score.gaps.join(", ") || "none"} | Strengths: ${score.strengths.join(", ") || "none"}`
}

export function buildCoachContext(profile: UserProfile, score: FinancialHealthScore): string {
  const totalIncome = getTotalIncome(profile)
  const netWorth = getNetWorth(profile)

  return `The user has completed their financial assessment. Here is their profile for context:

Age: ${profile.age} | Household income: ${formatCurrency(totalIncome)} | Net worth: ${formatCurrency(netWorth)}
Cash: ${formatCurrency(profile.cashAndHYSA)} | Brokerage: ${formatCurrency(profile.taxableBrokerage)}
Roth IRA: ${formatCurrency(profile.rothIRA)} | 401k: ${formatCurrency(profile.traditional401k)}
Monthly DCA: ${profile.monthlyDCA.map(p => `${p.ticker} $${p.monthlyAmount}`).join(", ") || "not specified"}
${profile.properties.length > 0 ? `Properties: ${profile.properties.map(p => `${p.type} ${p.label}`).join(", ")}` : ""}
Credit card debt: ${formatCurrency(profile.creditCardDebt)} | Other debt: ${formatCurrency(profile.studentLoanDebt + profile.carLoanDebt)}
Risk tolerance: ${profile.riskTolerance} | Primary goal: ${profile.primaryGoal}
Overall health score: ${score.overall}/100 (${score.grade})
Key gaps: ${score.gaps.join(", ") || "none"}

Answer the user's questions as a knowledgeable financial educator with this context in mind.`
}
