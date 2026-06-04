"use client"

import { useState } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, ChevronRight, CheckCircle2, TrendingUp, AlertCircle, Star, ArrowLeft } from "lucide-react"

// ─── Types ────────────────────────────────────────────────────────────────────

interface Priority {
  step: number
  title: string
  why: string
  impact: "critical" | "high" | "medium"
}

interface Projection {
  label: string
  monthly: number
  years: number
  result: number
  comparison?: { label: string; result: number }
}

interface Concept {
  term: string
  plain: string
}

interface Section {
  id: string
  label: string
  emoji: string
  age?: string
  headline: string
  subheadline: string
  accentColor: string
  benchmarks: { label: string; value: string; note: string }[]
  priorities: Priority[]
  projections: Projection[]
  concepts: Concept[]
  warnings: string[]
}

// ─── Content ──────────────────────────────────────────────────────────────────

const SECTIONS: Section[] = [
  {
    id: "18",
    label: "Age 18",
    emoji: "🌱",
    age: "18",
    headline: "Time is your only unfair advantage.",
    subheadline: "Every dollar you invest at 18 is worth 20× more than one invested at 45. You don't need a big income — you need to start.",
    accentColor: "#00d4aa",
    benchmarks: [
      { label: "Emergency Fund", value: "1–3 months", note: "Even $1,000 is a game-changer at this stage" },
      { label: "Retirement Savings", value: "Any amount", note: "Anything beats zero — $50/month matters" },
      { label: "Roth IRA", value: "Open immediately", note: "Requires earned income (job, freelance, etc.)" },
      { label: "Debt", value: "Zero high-interest", note: "Avoid credit card debt like it's poison" },
    ],
    priorities: [
      { step: 1, title: "Open a Roth IRA", impact: "critical",
        why: "The single best financial move available to you. Contributions grow tax-free for life. Every year you wait, you lose a slot forever. 2026 limit: $7,500." },
      { step: 2, title: "Build a starter emergency fund ($1,000)", impact: "critical",
        why: "Prevents you from going into debt the moment anything goes wrong. Put it in a high-yield savings account (HYSA) earning 4-5%." },
      { step: 3, title: "Contribute enough to get any employer 401(k) match", impact: "high",
        why: "A 3% employer match is an immediate 100% return. Never leave this money on the table." },
      { step: 4, title: "Invest in low-cost index funds inside your Roth IRA", impact: "high",
        why: "VTI or VOO gives you ownership in thousands of US companies for 0.03% annual cost. No stock picking needed." },
      { step: 5, title: "Automate everything", impact: "medium",
        why: "Set up auto-transfers on payday. Pay yourself first. Willpower is finite — automation is permanent." },
      { step: 6, title: "Avoid lifestyle inflation", impact: "medium",
        why: "The gap between what you earn and what you spend is your wealth. Guard it early." },
    ],
    projections: [
      {
        label: "Starting at 18 — $200/month",
        monthly: 200, years: 47, result: 1_245_000,
        comparison: { label: "Starting at 25 instead", result: 701_000 }
      },
      {
        label: "Starting at 18 — $500/month",
        monthly: 500, years: 47, result: 3_112_000,
        comparison: { label: "Starting at 25 instead", result: 1_753_000 }
      },
    ],
    concepts: [
      { term: "Compound interest", plain: "Earning returns on your returns. $1 at 18 becomes ~$31 at 65 at 8% annual growth. At 30, that same $1 only becomes $10." },
      { term: "Roth IRA", plain: "A retirement account where you pay taxes now (while your income is low) and never pay taxes again on the growth. Perfect for young, lower-income earners." },
      { term: "Index fund", plain: "A fund that owns a slice of every company in an index (like the S&P 500). Historically returns ~10% annually before inflation. No guesswork required." },
      { term: "Dollar-cost averaging (DCA)", plain: "Investing a fixed amount every month regardless of market conditions. Removes emotion from investing and smooths out volatility." },
    ],
    warnings: [
      "Crypto and single stocks are not investing — they're speculating. Keep them under 5% of your portfolio if at all.",
      "Never cash out a 401(k) when you change jobs. Roll it to an IRA or new employer plan. The penalty + taxes eat 30-40%.",
      "The best financial decisions at 18 are not what you buy — it's what debt you avoid.",
    ],
  },

  {
    id: "21",
    label: "Age 21",
    emoji: "⚡",
    age: "21",
    headline: "Your first real paycheck is the most important one.",
    subheadline: "You just unlocked access to employer benefits, tax-advantaged accounts, and the compound interest machine. The habits you build in the next 24 months follow you for life.",
    accentColor: "#00d4aa",
    benchmarks: [
      { label: "Emergency Fund", value: "$1,000–$5,000", note: "Priority #1 before anything else" },
      { label: "401(k)", value: "At least the match", note: "Contribute enough to get every free employer dollar" },
      { label: "Roth IRA", value: "Open it now", note: "Even $50/month makes a massive difference over 45 years" },
      { label: "Student Loans", value: "Know your rate", note: "Below 5%? Invest alongside payments. Above 7%? Pay aggressively." },
    ],
    priorities: [
      { step: 1, title: "Read every word of your employee benefits packet", impact: "critical",
        why: "Your employer benefits — 401k match, HSA, FSA, life insurance, disability — are worth thousands of dollars. Most 21-year-olds ignore them. Understand what you have before your first paycheck." },
      { step: 2, title: "Contribute enough to get the full 401(k) employer match", impact: "critical",
        why: "If your employer matches 3% of your salary, contribute at least 3%. That's an immediate 100% return — better than any investment. Don't leave this money on the table for a single month." },
      { step: 3, title: "Open a Roth IRA and automate a monthly contribution", impact: "critical",
        why: "At 21 with a modest income, your tax rate is probably the lowest it'll ever be. The Roth lets you pay taxes now (cheap) and never again on the growth. Even $100/month invested for 44 years at 8% = $462,000." },
      { step: 4, title: "Build your emergency fund to $2,000–$5,000", impact: "high",
        why: "Your first job often comes with unexpected costs: car repairs, relocation, medical bills. Without cash reserves, you'll go into credit card debt. Put this in a high-yield savings account earning 4–5%." },
      { step: 5, title: "Make a plan for student loans", impact: "high",
        why: "Under 5% interest rate? Make minimum payments and invest the rest. Over 7%? Aggressively pay down (it's a guaranteed return). Between 5–7%? Split the difference. Know your rate — it changes everything." },
      { step: 6, title: "Set up automatic transfers on payday", impact: "high",
        why: "Willpower fades. Automation is permanent. Set transfers to happen the same day your paycheck hits, before you can spend it. You won't miss what you never see." },
    ],
    projections: [
      {
        label: "Starting at 21 — $150/month",
        monthly: 150, years: 44, result: 693_000,
        comparison: { label: "Starting at 30 instead", result: 262_000 }
      },
      {
        label: "Starting at 21 — $400/month",
        monthly: 400, years: 44, result: 1_848_000,
        comparison: { label: "Starting at 30 instead", result: 699_000 }
      },
    ],
    concepts: [
      { term: "Employer match", plain: "Your employer contributes money to your 401(k) based on how much you contribute. A 3% match means they add 3% of your salary for free if you also contribute 3%. Always contribute at least enough to capture the full match." },
      { term: "Roth vs Traditional 401(k)/IRA", plain: "Roth = pay taxes now, never pay again on growth. Traditional = don't pay taxes now, pay later in retirement. At 21 with a low income, Roth almost always wins. Your tax rate now is likely lower than it'll be later." },
      { term: "Compound interest", plain: "Earning returns on your returns. $1 at 21 becomes ~$31 at 65 at 8% growth. $1 at 35 only becomes ~$10. Starting 14 years earlier triples your ending wealth from the same dollar." },
      { term: "High-yield savings account (HYSA)", plain: "A savings account paying 4–5% interest vs. 0.01% at a big bank. Use one for your emergency fund and any money you'll need within 1–2 years. FDIC insured, no risk, just better interest." },
    ],
    warnings: [
      "Lifestyle inflation is the fastest way to destroy your financial future. Just because you can afford something doesn't mean you should buy it.",
      "Credit cards are fine — but treat them as debit cards. Pay the full balance monthly. One year of carrying a balance at 20% APR wipes out months of investing gains.",
      "Don't pick individual stocks with money you can't afford to lose. Index funds beat the vast majority of individual stock pickers over 10+ years.",
    ],
  },

  {
    id: "25",
    label: "Age 25",
    emoji: "⚡",
    age: "25",
    headline: "Build the foundation before life gets complicated.",
    subheadline: "Your 20s are the highest-leverage years. Income is rising, obligations are manageable, and compound interest still has 40 years to work.",
    accentColor: "#4f9dff",
    benchmarks: [
      { label: "Emergency Fund", value: "3–6 months", note: "Fully funded in a HYSA before aggressive investing" },
      { label: "Retirement Savings", value: "~0.5× salary", note: "Roughly $30–50K saved by 25 puts you on track" },
      { label: "Roth IRA", value: "Max annually ($7,500)", note: "Prioritize this over taxable investing" },
      { label: "401(k)", value: "At minimum the match", note: "Then work toward 15% total retirement savings rate" },
    ],
    priorities: [
      { step: 1, title: "Fully fund your emergency fund (3–6 months)", impact: "critical",
        why: "Life happens: job loss, medical bills, car repairs. Without this, you'll raid investments at the worst time. Use a HYSA — you're earning 4–5% while waiting." },
      { step: 2, title: "Capture 100% of employer 401(k) match", impact: "critical",
        why: "Still the highest guaranteed return available. 3% match on a $70K salary = $2,100/year free. Never skip this." },
      { step: 3, title: "Eliminate high-interest debt (>7% APR)", impact: "critical",
        why: "You can't out-invest a 20% credit card APR. Paying off $10K at 20% gives a guaranteed 20% return. Do this before investing beyond the employer match." },
      { step: 4, title: "Max your Roth IRA ($7,500 in 2026)", impact: "high",
        why: "At 25, your income is likely below the Roth phase-out limits. This is your window. 40 years of tax-free growth is extraordinary." },
      { step: 5, title: "Increase 401(k) toward 15% of gross income", impact: "high",
        why: "Including employer match, target 15% total. Every 1% increase now means years less work later." },
      { step: 6, title: "Open a taxable brokerage for excess savings", impact: "medium",
        why: "Once tax-advantaged accounts are maxed, a taxable brokerage with index funds is the next step. No contribution limits." },
    ],
    projections: [
      {
        label: "Starting at 25 — $600/month",
        monthly: 600, years: 40, result: 2_103_000,
        comparison: { label: "Starting at 30 instead", result: 1_360_000 }
      },
      {
        label: "Starting at 25 — $1,200/month",
        monthly: 1_200, years: 40, result: 4_207_000,
        comparison: { label: "Starting at 30 instead", result: 2_720_000 }
      },
    ],
    concepts: [
      { term: "Backdoor Roth IRA", plain: "If your income exceeds ~$165K (single) or ~$246K (married), you can't contribute directly to a Roth IRA. The backdoor method: contribute to a Traditional IRA (non-deductible), then convert it to Roth. Totally legal." },
      { term: "Asset allocation", plain: "How you split investments between stocks, bonds, and other assets. At 25, most target 90–100% stocks (higher risk = higher long-term growth)." },
      { term: "Expense ratio", plain: "The annual fee charged by a fund. VOO charges 0.03%. Actively managed funds often charge 1%+. On $100K over 30 years, that difference is $200,000+." },
      { term: "Tax-loss harvesting", plain: "Selling losing investments to offset gains for tax purposes. More relevant once you have a taxable brokerage account." },
    ],
    warnings: [
      "Don't invest for a down payment you need in < 3 years. Market downturns are real — put short-term goals in HYSA or CDs.",
      "Student loan refinancing: only refinance federal loans to private if you're 100% certain you won't need income-driven repayment or forgiveness.",
      "Lifestyle inflation is the silent killer of wealth. A raise is only an asset if you invest the difference.",
    ],
  },

  {
    id: "30",
    label: "Age 30",
    emoji: "🎯",
    age: "30",
    headline: "The decade where the gap between ahead and behind gets wide.",
    subheadline: "Career is accelerating, life complexity is rising. The decisions you make in your 30s about savings rate, debt, and real estate will define your 50s.",
    accentColor: "#9b6dff",
    benchmarks: [
      { label: "Retirement Savings", value: "1× your salary", note: "Fidelity guideline: $80K saved on an $80K salary" },
      { label: "Emergency Fund", value: "3–6 months", note: "6 months if you're a homeowner or have dependents" },
      { label: "Total Retirement Rate", value: "15–20% of income", note: "Includes 401k + IRA + any other retirement accounts" },
      { label: "Net Worth", value: "> 0.5× annual income", note: "Median at 30–34 is ~$76K — beating this puts you ahead" },
    ],
    priorities: [
      { step: 1, title: "Hit 1× your salary in retirement accounts", impact: "critical",
        why: "The Fidelity benchmark. If you're behind, calculate the monthly contribution needed to close the gap by 35. The math is forgiving now — it won't be at 45." },
      { step: 2, title: "Work toward maxing your 401(k) ($24,500 in 2026)", impact: "critical",
        why: "Every dollar reduces your taxable income. On a $100K salary, maxing the 401k can save $5,000–9,000 in taxes annually depending on your bracket." },
      { step: 3, title: "Max your Roth IRA or execute Backdoor Roth", impact: "high",
        why: "If income > $165K (single) or $246K (married), you need the Backdoor Roth strategy. Open a Traditional IRA → contribute → convert to Roth. Do this every January." },
      { step: 4, title: "Open an HSA if you have a high-deductible health plan", impact: "high",
        why: "The HSA is the only triple tax-advantaged account: tax-deductible contributions, tax-free growth, tax-free withdrawals for medical. 2026 limits: $4,300 self / $8,550 family. Invest the HSA balance — don't treat it like a checking account." },
      { step: 5, title: "Evaluate homeownership math honestly", impact: "medium",
        why: "Buying only beats renting if you stay 5+ years. Run the price-to-rent ratio: divide home price by annual rent. Above 20 = renting often wins. Below 15 = buying likely wins." },
      { step: 6, title: "Get term life insurance if you have dependents", impact: "high",
        why: "20-year term policy at 30 is cheap ($25–50/month for a healthy non-smoker). If someone relies on your income, this is not optional." },
    ],
    projections: [
      {
        label: "Starting at 30 — $1,500/month",
        monthly: 1_500, years: 35, result: 3_435_000,
        comparison: { label: "Starting at 40 instead", result: 1_372_000 }
      },
      {
        label: "Starting at 30 — $2,500/month",
        monthly: 2_500, years: 35, result: 5_726_000,
        comparison: { label: "Starting at 40 instead", result: 2_287_000 }
      },
    ],
    concepts: [
      { term: "Mega Backdoor Roth", plain: "If your 401(k) plan allows after-tax contributions and in-service withdrawals, you can contribute up to $47,500 extra (beyond the $24,500 limit) and convert it to Roth. Not all plans allow this — check your plan documents." },
      { term: "HSA as a 'stealth IRA'", plain: "Invest HSA contributions in index funds and let them compound. After 65, you can withdraw for any purpose (just like a Traditional IRA). Before 65, withdrawals for medical expenses are completely tax-free." },
      { term: "Price-to-rent ratio", plain: "Home price ÷ annual rent. A $400K home with $2,000/month rent = ratio of 16.7. Under 15 = buying favors you. Over 20 = renting may be smarter financially." },
      { term: "Sequence of returns risk", plain: "A market crash right before retirement hurts far more than one in your 30s. In your 30s, market drops are gifts — you're buying shares cheap." },
    ],
    warnings: [
      "Don't over-concentrate in your employer's stock. Employees of companies that went bankrupt often lost both their job and their retirement savings simultaneously.",
      "Lifestyle creep in your 30s is the #1 wealth destroyer. Promotions and raises are wealth-building opportunities — not permission to upgrade everything.",
      "Review beneficiary designations on all accounts. A 401k beneficiary overrides your will. Make sure they're current after marriage, kids, or divorce.",
    ],
  },

  {
    id: "35",
    label: "Age 35",
    emoji: "🎯",
    age: "35",
    headline: "Your income is rising — make sure your wealth is rising faster.",
    subheadline: "At 35 you're likely at peak earning velocity. Life is getting more complex — home, family, career decisions — and the gap between people who optimize now and those who don't starts to compound permanently.",
    accentColor: "#9b6dff",
    benchmarks: [
      { label: "Retirement Savings", value: "2× your salary", note: "Fidelity benchmark: $120K saved on a $60K salary" },
      { label: "Emergency Fund", value: "6 months", note: "More if homeowner, self-employed, or have dependents" },
      { label: "Net Worth", value: "> 1× annual income", note: "Median at 35–39 is ~$100K — beating this is the goal" },
      { label: "Total Retirement Rate", value: "15–20% of income", note: "Including all accounts: 401k + IRA + taxable" },
    ],
    priorities: [
      { step: 1, title: "Verify you're on track for the 2× salary retirement benchmark", impact: "critical",
        why: "Fidelity says you should have 2× your salary saved by 35. Behind? You still have 30 years and peak earnings ahead — but the monthly contribution needed grows every year you wait. Calculate your gap now." },
      { step: 2, title: "Work toward maxing your 401(k) ($24,500 in 2026)", impact: "critical",
        why: "If you haven't maxed it yet, close the gap. Every $1,000 more per year at 35 is worth ~$10,000 at 65 at 8% growth. The tax deduction also lowers your current-year bill." },
      { step: 3, title: "Max your Roth IRA or execute Backdoor Roth", impact: "high",
        why: "If you're over the income limit (~$165K single / ~$246K married), you need the Backdoor Roth. Contribute to a non-deductible Traditional IRA, then convert it. Do this every January." },
      { step: 4, title: "Open an HSA if you're on a high-deductible health plan", impact: "high",
        why: "Triple tax benefit: deductible contributions, tax-free growth, tax-free medical withdrawals. Invest the HSA balance — don't leave it in cash. 2026 limits: $4,300 self / $8,550 family." },
      { step: 5, title: "Get term life insurance if you have dependents", impact: "critical",
        why: "A healthy 35-year-old can get a 25-year, $1M term policy for $40–70/month. If someone depends on your income, this is non-negotiable. Don't buy whole life — term is the right product here." },
      { step: 6, title: "Start a 529 college savings plan if you have children", impact: "medium",
        why: "Even $200/month started at birth = ~$75K by age 18. Contributions grow tax-free for qualified education expenses. And since SECURE 2.0, unused 529 funds can roll to the child's Roth IRA (up to $35K lifetime)." },
    ],
    projections: [
      {
        label: "Starting at 35 — $2,000/month",
        monthly: 2_000, years: 30, result: 2_891_000,
        comparison: { label: "Starting at 40 instead", result: 1_835_000 }
      },
      {
        label: "Starting at 35 — $3,000/month",
        monthly: 3_000, years: 30, result: 4_337_000,
        comparison: { label: "Starting at 40 instead", result: 2_753_000 }
      },
    ],
    concepts: [
      { term: "Backdoor Roth IRA", plain: "A legal workaround for high earners who can't contribute directly to a Roth IRA. Step 1: Contribute to a Traditional IRA (non-deductible). Step 2: Convert it to Roth. Do this in January each year. Watch out for the 'pro-rata rule' if you have other Traditional IRA funds." },
      { term: "HSA triple tax advantage", plain: "Contributions are tax-deductible, the money grows tax-free, and withdrawals for medical expenses are also tax-free. After 65, you can withdraw for any purpose (like a Traditional IRA). It's often called a 'stealth IRA.' Invest the balance." },
      { term: "529 → Roth IRA rollover", plain: "SECURE 2.0 (2024): If a 529 has been open 15+ years, you can roll unused funds to the beneficiary's Roth IRA — up to $35,000 lifetime, $7,500/year. This eliminates the risk of 'over-funding' a 529." },
      { term: "Term vs. whole life insurance", plain: "Term insurance covers you for a set period (e.g., 20 years) at a low, fixed cost. Whole life is permanent but dramatically more expensive and combines insurance with a low-return 'investment' component. For most people, buy term and invest the difference." },
    ],
    warnings: [
      "Don't fund your children's college at the expense of your retirement. Your children can borrow for school. No one loans you money for retirement.",
      "Review your beneficiary designations on all accounts. A 401k beneficiary overrides your will — make sure they're current after any life change.",
      "A pay raise is only wealth if you invest the difference. Lifestyle inflation at 35 has a 30-year compounding cost.",
    ],
  },

  {
    id: "40",
    label: "Age 40",
    emoji: "🏔️",
    age: "40",
    headline: "Mid-game. The next decade matters more than any other.",
    subheadline: "The moves you make between 40 and 50 are disproportionately impactful. Compound interest still has 20+ years to work, and your income is likely near its peak.",
    accentColor: "#ff8c42",
    benchmarks: [
      { label: "Retirement Savings", value: "3× your salary", note: "Behind? Don't panic — max contributions now still close the gap" },
      { label: "Net Worth", value: "3–4× income", note: "Median 40–44 with high income is ~$420K — aim above this" },
      { label: "Debt", value: "No high-interest debt", note: "Mortgage is fine; credit cards and car loans should be gone" },
      { label: "Insurance", value: "Fully covered", note: "Life, disability, umbrella — all essential at this stage" },
    ],
    priorities: [
      { step: 1, title: "Audit your retirement gap", impact: "critical",
        why: "Fidelity target at 40: 3× your salary. Behind? Calculate: at $2,000/month with a current $150K balance, you'll have ~$2.1M at 65. Model your specific gap and set a monthly target." },
      { step: 2, title: "Max your 401(k) — $24,500 employee limit in 2026", impact: "critical",
        why: "Ages 50–59 and 64+: add $8,000 catch-up ($32,500 total). Ages 60–63: SECURE 2.0 super catch-up raises limit to $35,750. Combined employer + employee max: $72,000." },
      { step: 3, title: "Max Roth IRA / Backdoor Roth ($7,500 in 2026)", impact: "high",
        why: "Tax diversification is critical in your 40s. Having both pre-tax (401k) and after-tax (Roth) accounts gives you flexibility in retirement to manage your tax bracket." },
      { step: 4, title: "Maximize HSA contributions and invest them", impact: "high",
        why: "Medical expenses in retirement are substantial — average couple spends $315K+ out-of-pocket. An invested HSA is the most tax-efficient way to prepare for this." },
      { step: 5, title: "Get disability insurance if you don't have it", impact: "critical",
        why: "At 40, disability is statistically more likely than death before retirement. Your income is your most valuable asset. Protect it. Long-term disability should replace 60–70% of income." },
      { step: 6, title: "Create or update your estate plan", impact: "high",
        why: "Will, power of attorney, healthcare directive, and trust (if assets > $500K). Without a will, state law decides what happens to your assets and who raises your children." },
      { step: 7, title: "Evaluate taxable brokerage for bridge income", impact: "medium",
        why: "If targeting retirement before 59½, you need money outside retirement accounts. A taxable brokerage index fund portfolio bridges the gap." },
    ],
    projections: [
      {
        label: "$2,000/month + $150K current balance",
        monthly: 2_000, years: 25, result: 2_985_000,
        comparison: { label: "Same path starting at 45", result: 1_758_000 }
      },
      {
        label: "$3,500/month + $300K current balance",
        monthly: 3_500, years: 25, result: 5_400_000,
        comparison: { label: "Same path starting at 45", result: 2_820_000 }
      },
    ],
    concepts: [
      { term: "Tax diversification", plain: "Owning accounts with different tax treatments (pre-tax 401k, after-tax Roth, taxable brokerage) lets you choose which bucket to withdraw from in retirement based on your tax situation that year." },
      { term: "Super catch-up (SECURE 2.0)", plain: "Ages 60–63 get a special higher 401(k) catch-up contribution of $11,250 (total $35,750) rather than the standard $8,000. This is specifically designed to help late starters close the gap." },
      { term: "4% withdrawal rule", plain: "A common guideline: you can withdraw 4% of your portfolio in year 1 of retirement, then adjust for inflation each year, and have a high probability of not running out over 30 years. To retire on $100K/year, target a $2.5M portfolio." },
      { term: "Asset location", plain: "Not just what you own, but where you own it. High-growth assets belong in Roth (tax-free growth). Bonds and dividend payers belong in tax-deferred 401k. Tax-efficient index funds work in taxable accounts." },
    ],
    warnings: [
      "College vs. retirement: fund retirement first. You can borrow for college. No one loans you money for retirement.",
      "Don't lock up liquidity in real estate at the expense of maxing retirement accounts. Illiquid assets can't pay bills.",
      "Watch out for 'sequence of returns risk' as you approach 50 — consider gradually shifting toward more conservative allocation.",
    ],
  },

  {
    id: "45",
    label: "Age 45",
    emoji: "🏔️",
    age: "45",
    headline: "You're 20 years out. That's plenty of time — if you start now.",
    subheadline: "At 45, peak earnings meet peak life complexity. Kids in high school, aging parents, career decisions. The next 10 years are the highest-leverage decade of your financial life.",
    accentColor: "#ff8c42",
    benchmarks: [
      { label: "Retirement Savings", value: "4× your salary", note: "Fidelity benchmark: $320K saved on an $80K salary" },
      { label: "Net Worth", value: "5–7× income", note: "High-earners aged 45–49 median: ~$500K–$750K" },
      { label: "Debt", value: "Non-mortgage eliminated", note: "No credit cards, car loans, or student debt at this stage" },
      { label: "Insurance", value: "Fully reviewed", note: "Life, disability, umbrella — review coverage annually" },
    ],
    priorities: [
      { step: 1, title: "Close the gap to the 4× salary retirement benchmark", impact: "critical",
        why: "If you're behind, model what monthly contribution closes the gap by 65. At 45 with 20 years, $2,000/month at 8% produces ~$1.18M. The math is still on your side — but the window is closing." },
      { step: 2, title: "Max 401(k) at $24,500 — catch-up at 50 unlocks more", impact: "critical",
        why: "You're 5 years away from the 50+ catch-up ($32,500 total). For now, max the standard $24,500. With 20 years, every dollar you put in today is worth 4.6× at retirement at 8% growth." },
      { step: 3, title: "Aggressively build your Roth balance via Backdoor Roth", impact: "high",
        why: "At peak earnings, you likely need the Backdoor Roth. Tax-free Roth withdrawals in retirement give you the ability to manage your tax bracket strategically. 20 years of compounding remains — fill this account." },
      { step: 4, title: "Get serious about college cost planning for teenagers", impact: "high",
        why: "If your kids are 10–16, college is 2–8 years away. 529 contributions still get tax-free growth. Know your number: private college is $85K+/year. Public is $25-35K. Decide what you'll cover and start the conversation." },
      { step: 5, title: "Review and update your estate plan", impact: "high",
        why: "Will, healthcare directive, power of attorney, and potentially a revocable trust if your estate exceeds $500K. Without a will, state law governs your assets. If you have children, specify guardianship explicitly." },
      { step: 6, title: "Evaluate long-term care insurance", impact: "medium",
        why: "70% of people over 65 will need some form of long-term care. The average nursing home costs $90K+/year. Buying LTC insurance at 45 is significantly cheaper than at 60. Evaluate hybrid life/LTC policies." },
      { step: 7, title: "Build a 'bridge account' for early retirement income", impact: "medium",
        why: "You can't touch 401k/IRA funds penalty-free until 59½. A taxable brokerage or cash position bridges any gap if you plan to retire before then. Start sizing this account in your late 40s." },
    ],
    projections: [
      {
        label: "$2,500/month + $200K current balance",
        monthly: 2_500, years: 20, result: 2_921_000,
        comparison: { label: "Starting this at 50 instead", result: 1_797_000 }
      },
      {
        label: "$4,000/month + $400K current balance",
        monthly: 4_000, years: 20, result: 5_252_000,
        comparison: { label: "Starting this at 50 instead", result: 3_007_000 }
      },
    ],
    concepts: [
      { term: "Sequence of returns risk", plain: "A major bear market in your first few years of retirement can permanently damage your portfolio, even if long-term returns are fine. At 45, start thinking about reducing volatility in the 5 years before your target retirement date." },
      { term: "Tax bracket management", plain: "In retirement, your income is whatever you withdraw. Having Roth (tax-free) + Traditional (pre-tax) + taxable accounts lets you engineer your income to stay in lower tax brackets. Build all three buckets now." },
      { term: "Long-term care insurance", plain: "Insurance that covers in-home care, assisted living, or nursing home costs. Buying at 45 costs roughly half what it does at 60. Hybrid life/LTC policies let unused LTC benefits pass to heirs as a death benefit." },
      { term: "529 superfunding", plain: "You can contribute 5 years' worth of gift tax exclusions upfront: $90K per parent ($180K combined) into a 529 in one year. Useful for a lump sum or inheritance windfall when college is approaching." },
    ],
    warnings: [
      "College funding vs. retirement: if you must choose, fund retirement first. Your child can take loans. Scholarships exist. You cannot borrow for retirement.",
      "Don't chase yield with conservative positioning. A 45-year-old with a 20-year horizon can still tolerate 70-80% equities. Going too conservative too early costs more than market volatility.",
      "Avoid big financial decisions under stress. Career changes, divorce, caring for aging parents — all create pressure to make hasty financial moves. Slow down on large decisions during turbulent periods.",
    ],
  },

  {
    id: "50",
    label: "Age 50",
    emoji: "🎯",
    age: "50",
    headline: "Catch-up contributions just unlocked. Use every dollar.",
    subheadline: "At 50, the IRS gives you more room to save. SECURE 2.0 created an even larger window at 60–63. The decade from 50 to 60 is the single biggest retirement savings opportunity of your life.",
    accentColor: "#4f9dff",
    benchmarks: [
      { label: "Retirement Savings", value: "6× your salary", note: "Fidelity benchmark — $480K on an $80K salary" },
      { label: "Emergency Fund", value: "6–12 months", note: "Approaching retirement = more cash buffer" },
      { label: "Debt", value: "Debt-free plan by 60", note: "Goal: enter retirement with zero non-mortgage debt" },
      { label: "Healthcare plan", value: "Mapped to 65", note: "Know how you'll cover healthcare from retirement to Medicare" },
    ],
    priorities: [
      { step: 1, title: "Maximize catch-up contributions starting today", impact: "critical",
        why: "At 50+, the 401(k) limit rises to $32,500 ($24,500 + $8,000 catch-up). The Roth IRA limit rises to $8,500. That's $41,000/year in tax-advantaged space. Use all of it. 15 years of maxing everything can close most retirement gaps." },
      { step: 2, title: "Understand the SECURE 2.0 super catch-up (ages 60–63)", impact: "critical",
        why: "Ages 60–63 get an even larger 401(k) catch-up: $11,250 instead of $8,000, for a total of $35,750. This is specifically designed for late-starters. Plan now so you're financially positioned to maximize it when you hit 60." },
      { step: 3, title: "Plan your Social Security claiming strategy", impact: "high",
        why: "Taking Social Security at 62 gives ~70% of your full benefit. Waiting to 70 gives 124%. Every year you delay past 62 permanently increases your benefit ~6–8%. For most people, delaying to 67–70 is the right move — but it depends on your health and other income sources." },
      { step: 4, title: "Map your healthcare bridge to Medicare (age 65)", impact: "critical",
        why: "If you retire before 65, you need health insurance. COBRA is expensive. ACA marketplace plans are an option. Healthcare costs pre-Medicare can run $1,000–$2,000/month for a couple. Budget for this explicitly — it's the most underestimated retirement cost." },
      { step: 5, title: "Begin gradually reducing equity exposure", impact: "medium",
        why: "The classic target-date approach: subtract your age from 110 to get equity percentage. At 50, ~60–70% equities. At 60, ~50–60%. This isn't mandatory, but sequence of returns risk grows as retirement approaches." },
      { step: 6, title: "Get a complete estate plan if you haven't", impact: "high",
        why: "Will, trust (if estate > $1M), healthcare directive, durable power of attorney, and updated beneficiary designations on all accounts. This is non-negotiable at 50. Review it every 3–5 years or after any major life change." },
    ],
    projections: [
      {
        label: "$3,500/month at 50+ catch-up + $300K balance",
        monthly: 3_500, years: 17, result: 2_374_000,
        comparison: { label: "Only $2,000/month and waiting", result: 1_147_000 }
      },
      {
        label: "Full max ($41K/yr) + $500K balance",
        monthly: 3_417, years: 17, result: 4_054_000,
        comparison: { label: "Investing $2,500/month instead", result: 2_219_000 }
      },
    ],
    concepts: [
      { term: "Social Security claiming strategy", plain: "You can claim Social Security from 62 to 70. Each year you delay past your full retirement age (67 for most), your benefit increases ~8%. Delaying from 62 to 70 nearly doubles your monthly benefit. A break-even analysis (how long to live for delayed claiming to win) typically falls around age 80–82." },
      { term: "Required Minimum Distributions (RMDs)", plain: "Starting at age 73 (SECURE 2.0), you must withdraw minimum amounts from Traditional IRA/401k annually. Roth IRAs don't have RMDs. Large RMDs can push you into higher tax brackets. Managing Traditional vs. Roth conversions in your 50s and early 60s helps reduce future RMD burden." },
      { term: "Healthcare bridge strategy", plain: "The gap between retirement and Medicare eligibility (age 65). Options: COBRA (expensive, only 18 months), ACA marketplace (income-based subsidies available), spouse's employer plan, or part-time work with benefits. Plan this before you retire." },
      { term: "Roth conversion ladder", plain: "Converting Traditional IRA funds to Roth over multiple years in your 50s and early 60s — when income may be lower — pays taxes at a lower rate and builds tax-free wealth. Conversions are subject to income limits for Medicare premium surcharges (IRMAA), so size them carefully." },
    ],
    warnings: [
      "Don't underestimate healthcare costs in retirement. A 65-year-old couple is projected to spend $315,000+ out-of-pocket on healthcare in retirement (Fidelity estimate). The HSA is your best weapon against this.",
      "RMDs from large Traditional IRA/401k balances can push you into high tax brackets. Consider Roth conversions in your 50s and early 60s to reduce future RMD burden.",
      "Be cautious about 'one more year' syndrome — working one more year to hit an arbitrary number can cost you years of healthy retirement. Have a clear, defensible number before you give notice.",
    ],
  },

  {
    id: "parents",
    label: "Parents & Kids",
    emoji: "👨‍👩‍👧",
    headline: "The greatest financial gift isn't money — it's a head start.",
    subheadline: "A parent who puts $2,000/year into a Roth IRA for their child from age 10 to 18 could give them $1M+ at retirement. Here's every tool available.",
    accentColor: "#facc15",
    benchmarks: [
      { label: "Custodial Roth IRA", value: "Any earned income", note: "Even babysitting or lawn mowing qualifies" },
      { label: "529 Plan", value: "No annual limit", note: "$18K/year gift tax exclusion per parent; 5-year superfunding option" },
      { label: "529 → Roth Rollover", value: "$35,000 lifetime max", note: "SECURE 2.0 Act: 15-year-old 529 can roll to beneficiary's Roth IRA" },
      { label: "UTMA/UGMA", value: "No contribution limit", note: "Taxable custodial account; transfers to child at 18 or 21" },
    ],
    priorities: [
      { step: 1, title: "Open a Custodial Roth IRA the moment your child has any earned income", impact: "critical",
        why: "No age minimum. A 10-year-old who earns $500 mowing lawns can have $500 contributed to a Roth IRA. You can contribute up to their earned income (max $7,500). Left alone, $1,000/year from age 10–18 grows to $350,000+ at 65." },
      { step: 2, title: "Open a 529 college savings plan early", impact: "high",
        why: "Tax-free growth for education expenses. Open it at birth — 18 years of compound growth matters. Even $100/month from birth = $45K+ at 18. Front-load with 5-year gift tax superfunding ($180K in year 1 from both parents)." },
      { step: 3, title: "Understand the 529 → Roth IRA rollover (SECURE 2.0)", impact: "high",
        why: "If your child gets a scholarship or doesn't use all 529 funds, you can roll unused 529 money to the beneficiary's Roth IRA — up to $35,000 lifetime, $7,500/year, after the 529 has been open 15+ years. This eliminates the 'fear of over-funding' a 529." },
      { step: 4, title: "Teach earned income through documented work", impact: "high",
        why: "Pay your child for real work — yard work, cleaning, helping with a family business. Document it properly. This creates Roth-eligible earned income and teaches the money-work connection simultaneously." },
      { step: 5, title: "Consider a UTMA/UGMA for money beyond Roth limits", impact: "medium",
        why: "No contribution limits, no purpose restrictions. Great for money that exceeds Roth IRA limits or that the child might need before retirement age. The Kiddie Tax applies (unearned income over $2,500 taxed at parent's rate until 19 or full-time student at 24)." },
      { step: 6, title: "Start financial education at every age", impact: "high",
        why: "Ages 6–10: physical savings jar, allowance split into spend/save/give. Ages 11–14: bank account, seeing interest grow. Ages 15–18: Roth IRA, understand what they own and why. The best inheritance is financial literacy." },
    ],
    projections: [
      {
        label: "Custodial Roth: $1,000/yr ages 10–18, then left alone",
        monthly: 83, years: 55, result: 347_000,
        comparison: { label: "Child starts at 22 on their own instead", result: 148_000 }
      },
      {
        label: "Custodial Roth: $3,000/yr ages 10–18, then left alone",
        monthly: 250, years: 55, result: 1_040_000,
        comparison: { label: "Starting these contributions at 22 instead", result: 444_000 }
      },
    ],
    concepts: [
      { term: "529 Plan", plain: "A tax-advantaged savings account for education expenses. Contributions grow tax-free; withdrawals for qualified education expenses are tax-free. 34 states offer additional state tax deductions." },
      { term: "529 → Roth rollover (SECURE 2.0)", plain: "Starting in 2024: a 529 that has been open 15+ years can roll up to $35,000 (lifetime) into the beneficiary's Roth IRA, subject to the annual Roth IRA contribution limit. The 529 account holder must be the same as the Roth IRA beneficiary." },
      { term: "Custodial Roth IRA", plain: "A Roth IRA owned by a minor, managed by a parent/guardian until the child reaches adulthood. Requires the child to have earned income. Contributions can't exceed earned income or the $7,500 annual limit, whichever is less." },
      { term: "UTMA/UGMA", plain: "Uniform Transfers/Gifts to Minors Act accounts. Taxable brokerage accounts for minors. No contribution limits, no purpose restrictions. Legally the child's money — transfers to them at 18 or 21 depending on state." },
      { term: "Gift tax exclusion", plain: "In 2026, you can gift $18,000 per person per year without gift tax implications. Two parents can give $36,000 to one child's 529. The 5-year superfunding rule lets you contribute 5 years' worth ($90K per parent) in year 1." },
      { term: "Kiddie Tax", plain: "Unearned income (interest, dividends, capital gains) above $2,500 for children under 19 (or full-time students under 24) is taxed at the parents' marginal rate. Earned income (wages) is always taxed at the child's rate." },
    ],
    warnings: [
      "529 over-funding: worry less — SECURE 2.0's Roth rollover provision means unused funds can go to retirement, not just be penalized.",
      "Don't sacrifice your own retirement to fund your child's college. Your child can take loans; you cannot borrow for retirement.",
      "Document your child's earned income carefully (payroll records, receipts) if you're running it through a family business. The IRS scrutinizes this.",
    ],
  },
]

// ─── Components ───────────────────────────────────────────────────────────────

const IMPACT_STYLES = {
  critical: { dot: "bg-[#ff4d6d]", text: "text-[#ff4d6d]", label: "Critical" },
  high:     { dot: "bg-[#ff8c42]", text: "text-[#ff8c42]", label: "High" },
  medium:   { dot: "bg-[#facc15]", text: "text-[#facc15]", label: "Medium" },
}

function fmt(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`
  return `$${n}`
}

function ProjectionCard({ p, accent }: { p: Projection; accent: string }) {
  const diff = p.result - (p.comparison?.result ?? 0)
  return (
    <div className="rounded-2xl border border-[#2a3050] bg-[#0f1117] p-5">
      <p className="text-xs text-[#8b9bb8] mb-3">{p.label}</p>
      <div className="flex items-end gap-3 mb-3">
        <span className="text-4xl font-black" style={{ color: accent }}>{fmt(p.result)}</span>
        <span className="text-sm text-[#8b9bb8] mb-1">by retirement at 8% avg return</span>
      </div>
      <div className="text-xs text-[#8b9bb8] mb-1">
        ${p.monthly.toLocaleString()}/month × {p.years} years
      </div>
      {p.comparison && (
        <div className="mt-3 pt-3 border-t border-[#2a3050]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#8b9bb8]">{p.comparison.label}</span>
            <span className="text-sm font-semibold text-[#ff4d6d]">{fmt(p.comparison.result)}</span>
          </div>
          <p className="text-xs text-[#00d4aa] mt-1.5 font-semibold">
            Starting earlier = {fmt(diff)} more wealth
          </p>
        </div>
      )}
    </div>
  )
}

function SectionContent({ section }: { section: Section }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8"
    >
      {/* Hero */}
      <div className="rounded-2xl p-6 border" style={{ borderColor: section.accentColor + "40", background: section.accentColor + "0d" }}>
        <div className="flex items-center gap-3 mb-3">
          <span className="text-4xl">{section.emoji}</span>
          {section.age && (
            <span className="text-sm font-bold px-3 py-1 rounded-full" style={{ color: section.accentColor, background: section.accentColor + "22" }}>
              Age {section.age} Cheat Sheet
            </span>
          )}
        </div>
        <h2 className="text-2xl font-black text-[#f0f4ff] mb-2">{section.headline}</h2>
        <p className="text-[#8b9bb8] leading-relaxed max-w-2xl">{section.subheadline}</p>
      </div>

      {/* Benchmarks */}
      <div>
        <h3 className="text-sm font-bold text-[#8b9bb8] uppercase tracking-widest mb-3">Where you should be</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {section.benchmarks.map((b) => (
            <div key={b.label} className="rounded-xl border border-[#2a3050] bg-[#1a1f2e] p-4">
              <p className="text-xs text-[#8b9bb8]">{b.label}</p>
              <p className="text-base font-bold text-[#f0f4ff] mt-0.5">{b.value}</p>
              <p className="text-xs text-[#4a5568] mt-1">{b.note}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Priority checklist */}
      <div>
        <h3 className="text-sm font-bold text-[#8b9bb8] uppercase tracking-widest mb-3">Priority action list — in order</h3>
        <div className="space-y-3">
          {section.priorities.map((p) => {
            const style = IMPACT_STYLES[p.impact]
            return (
              <div key={p.step} className="flex gap-4 rounded-xl border border-[#2a3050] bg-[#1a1f2e] p-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-black"
                  style={{ background: section.accentColor + "22", color: section.accentColor }}>
                  {p.step}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-semibold text-[#f0f4ff]">{p.title}</span>
                    <span className={`text-[10px] font-bold uppercase tracking-wide ${style.text}`}>
                      {style.label}
                    </span>
                  </div>
                  <p className="text-sm text-[#8b9bb8] leading-relaxed">{p.why}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Projections */}
      <div>
        <h3 className="text-sm font-bold text-[#8b9bb8] uppercase tracking-widest mb-3">If you stay the course — projections at 8% avg return</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {section.projections.map((p) => (
            <ProjectionCard key={p.label} p={p} accent={section.accentColor} />
          ))}
        </div>
        <p className="text-xs text-[#4a5568] mt-2 italic">Educational estimates only. 8% is the historical S&P 500 average after inflation is not accounted for. Actual returns vary. Not financial advice.</p>
      </div>

      {/* Concepts */}
      <div>
        <h3 className="text-sm font-bold text-[#8b9bb8] uppercase tracking-widest mb-3">Key concepts to understand</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {section.concepts.map((c) => (
            <div key={c.term} className="rounded-xl border border-[#2a3050] bg-[#0f1117] p-4">
              <p className="text-sm font-bold text-[#f0f4ff] mb-1">{c.term}</p>
              <p className="text-sm text-[#8b9bb8] leading-relaxed">{c.plain}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Warnings */}
      <div>
        <h3 className="text-sm font-bold text-[#8b9bb8] uppercase tracking-widest mb-3">Common mistakes to avoid</h3>
        <div className="space-y-2">
          {section.warnings.map((w, i) => (
            <div key={i} className="flex gap-3 rounded-xl border border-[#ff4d6d]/20 bg-[#3d0015]/40 p-3">
              <AlertCircle size={16} className="text-[#ff4d6d] mt-0.5 flex-shrink-0" />
              <p className="text-sm text-[#8b9bb8]">{w}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <p className="text-xs text-[#4a5568] text-center pb-4 italic">
        This guide is for educational purposes only and does not constitute financial, tax, or legal advice. Contribution limits shown are for 2026. Consult a licensed financial advisor or CPA before making financial decisions.
      </p>
    </motion.div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function GuidePage() {
  const [activeId, setActiveId] = useState("18")

  const active = SECTIONS.find((s) => s.id === activeId) ?? SECTIONS[0]

  return (
    <div className="min-h-screen gradient-hero">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-[#2a3050] bg-[#0f1117]/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 text-[#8b9bb8] hover:text-[#f0f4ff] transition-colors text-sm">
            <ArrowLeft size={15} />
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-[#4f9dff] to-[#9b6dff] flex items-center justify-center">
              <Sparkles size={11} className="text-white" />
            </div>
            <span className="font-semibold text-[#f0f4ff]">FinCoach AI</span>
          </Link>
          <div className="flex items-center gap-1 overflow-x-auto">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => setActiveId(s.id)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  activeId === s.id
                    ? "bg-[#4f9dff] text-white"
                    : "text-[#8b9bb8] hover:text-[#f0f4ff] hover:bg-[#1a1f2e]"
                }`}
              >
                <span>{s.emoji}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Page header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#4f9dff]/30 bg-[#0d1a2e] text-xs text-[#4f9dff] font-semibold mb-4">
            <Star size={11} /> Financial Literacy Cheat Sheets
          </div>
          <h1 className="text-3xl font-black text-[#f0f4ff]">Your Age-by-Age Financial Playbook</h1>
          <p className="text-[#8b9bb8] mt-2 max-w-xl mx-auto">
            Step-by-step priorities, benchmarks, projections, and concepts — exactly what to do at every stage.
          </p>
        </div>

        {/* Tab bar (desktop inline, mobile scroll) */}
        <div className="flex gap-2 overflow-x-auto pb-1 mb-8 justify-center flex-wrap">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveId(s.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                activeId === s.id
                  ? "border-transparent text-white"
                  : "border-[#2a3050] text-[#8b9bb8] hover:border-[#4f9dff]/40 hover:text-[#f0f4ff]"
              }`}
              style={activeId === s.id ? { background: s.accentColor + "33", borderColor: s.accentColor + "60", color: s.accentColor } : {}}
            >
              <span className="text-lg">{s.emoji}</span>
              {s.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <SectionContent key={activeId} section={active} />
        </AnimatePresence>
      </div>
    </div>
  )
}
