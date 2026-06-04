"use client"

import { useState, useRef, KeyboardEvent } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useUserProfile } from "@/context/UserProfileContext"
import { UserProfile, RealProperty, DCAPosition } from "@/lib/types"
import { PERSONAS } from "@/lib/personas"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sparkles, ChevronLeft, ChevronRight, Check, Plus, Trash2, ArrowRight } from "lucide-react"

type Mode = "pick" | "quick" | "detailed" | "samples"

// ─── Helpers ──────────────────────────────────────────────────────────────────

const n = (v: string) => parseFloat(v.replace(/[^0-9.]/g, "")) || 0

function fmtInput(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "")
  if (!digits) return ""
  return parseInt(digits).toLocaleString()
}

// ─── Shared UI primitives ─────────────────────────────────────────────────────

function MoneyInput({
  label, hint, value, onChange, placeholder = "0", autoFocus = false,
}: {
  label: string; hint?: string; value: string
  onChange: (v: string) => void; placeholder?: string; autoFocus?: boolean
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-semibold text-[#8b9bb8]">{label}</label>
      {hint && <p className="text-xs text-[#4a5568]">{hint}</p>}
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4a5568] font-semibold text-sm">$</span>
        <input
          autoFocus={autoFocus}
          className="w-full rounded-xl border border-[#2a3050] bg-[#0f1117] pl-8 pr-4 py-3.5 text-[#f0f4ff] placeholder:text-[#2a3050] focus:outline-none focus:ring-2 focus:ring-[#4f9dff] focus:border-transparent transition-all text-base font-medium"
          value={value}
          placeholder={placeholder}
          inputMode="numeric"
          onChange={(e) => onChange(fmtInput(e.target.value))}
        />
      </div>
    </div>
  )
}

function CardOption({
  icon, label, desc, selected, onClick, accent = "#4f9dff",
}: {
  icon: string; label: string; desc: string; selected: boolean
  onClick: () => void; accent?: string
}) {
  return (
    <button
      onClick={onClick}
      className="relative text-left rounded-2xl border p-4 transition-all duration-150 hover:scale-[1.02] active:scale-[0.98]"
      style={{
        borderColor: selected ? accent : "#2a3050",
        background: selected ? accent + "18" : "#0f1117",
      }}
    >
      {selected && (
        <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full flex items-center justify-center"
          style={{ background: accent }}>
          <Check size={11} className="text-white" />
        </span>
      )}
      <div className="text-2xl mb-2">{icon}</div>
      <div className="text-sm font-bold" style={{ color: selected ? accent : "#f0f4ff" }}>{label}</div>
      <div className="text-xs text-[#8b9bb8] mt-0.5 leading-relaxed">{desc}</div>
    </button>
  )
}

function StepDots({ total, current }: { total: number; current: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-6">
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className="transition-all duration-300 rounded-full"
          style={{
            width: i === current ? 20 : 8,
            height: 8,
            background: i < current ? "#4f9dff" : i === current ? "#4f9dff" : "#2a3050",
          }} />
      ))}
    </div>
  )
}

function QuestionFrame({
  qNum, total, question, hint, onBack, onNext, canAdvance, nextLabel = "Continue", children, direction,
}: {
  qNum: number; total: number; question: string; hint?: string
  onBack: () => void; onNext: () => void; canAdvance: boolean
  nextLabel?: string; children: React.ReactNode; direction: number
}) {
  function handleKey(e: KeyboardEvent) {
    if (e.key === "Enter" && canAdvance) onNext()
  }
  return (
    <div onKeyDown={handleKey}>
      <StepDots total={total} current={qNum - 1} />
      <div className="text-center mb-6">
        <span className="text-xs font-bold text-[#4a5568] uppercase tracking-widest">
          {qNum} of {total}
        </span>
        <h2 className="text-2xl font-black text-[#f0f4ff] mt-2 leading-snug">{question}</h2>
        {hint && <p className="text-sm text-[#8b9bb8] mt-1.5 max-w-sm mx-auto">{hint}</p>}
      </div>
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={qNum}
          custom={direction}
          initial={{ opacity: 0, x: direction * 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction * -40 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
      <div className="flex items-center justify-between mt-6 pt-4 border-t border-[#1a1f2e]">
        <button onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-[#8b9bb8] hover:text-[#f0f4ff] transition-colors">
          <ChevronLeft size={15} /> Back
        </button>
        <Button onClick={onNext} disabled={!canAdvance} className="gap-2 px-6">
          {nextLabel === "Get My Score" && <Sparkles size={15} />}
          {nextLabel}
          {nextLabel !== "Get My Score" && <ChevronRight size={15} />}
        </Button>
      </div>
    </div>
  )
}

// ─── Quick Mode (6 focused questions) ─────────────────────────────────────────

interface QuickState {
  age: string
  situation: "single" | "married" | "family" | "single_parent" | ""
  income: string
  cash: string; brokerage: string; retirement: string
  monthlyInvest: string
  creditCard: string; studentLoans: string; carLoan: string; otherDebt: string
  goal: string; risk: string
}

const SITUATIONS = [
  { value: "single", icon: "🧑", label: "Single", desc: "Living independently" },
  { value: "married", icon: "👫", label: "Couple", desc: "Married or partnered, no kids" },
  { value: "family", icon: "👨‍👩‍👧", label: "Family", desc: "Married or partnered with kids" },
  { value: "single_parent", icon: "🧑‍👧", label: "Single Parent", desc: "Supporting children solo" },
]

const GOALS = [
  { value: "wealth_accumulation", icon: "📈", label: "Build Wealth", desc: "Grow net worth long-term" },
  { value: "retirement", icon: "🏖️", label: "Retire Comfortably", desc: "Secure retirement at 60–67" },
  { value: "financial_independence", icon: "🔥", label: "Financial Freedom", desc: "FIRE — retire early, work optional" },
  { value: "home_purchase", icon: "🏡", label: "Buy a Home", desc: "Save for a down payment" },
]

const RISKS = [
  { value: "conservative", icon: "🛡️", label: "Conservative", desc: "Stability first, slow growth" },
  { value: "moderate", icon: "⚖️", label: "Moderate", desc: "Balanced risk and reward" },
  { value: "growth", icon: "📊", label: "Growth", desc: "Accept ups and downs for gains" },
  { value: "aggressive", icon: "🚀", label: "Aggressive", desc: "Max long-term growth, high volatility" },
]

function QuickMode({ onBack }: { onBack: () => void }) {
  const { setProfile } = useUserProfile()
  const [q, setQ] = useState(1)
  const [dir, setDir] = useState(1)
  const [d, setD] = useState<QuickState>({
    age: "", situation: "",
    income: "", cash: "", brokerage: "", retirement: "",
    monthlyInvest: "", creditCard: "", studentLoans: "", carLoan: "", otherDebt: "",
    goal: "", risk: "",
  })

  const set = (field: keyof QuickState, value: string) =>
    setD((prev) => ({ ...prev, [field]: value }))

  function go(next: number) {
    setDir(next > q ? 1 : -1)
    setQ(next)
  }

  function submit() {
    const isMarried = d.situation === "married" || d.situation === "family"
    const hasDeps = d.situation === "family" || d.situation === "single_parent"
    const profile: UserProfile = {
      age: n(d.age),
      maritalStatus: isMarried ? "married" : "single",
      numDependents: hasDeps ? 1 : 0,
      primaryIncome: { baseSalary: n(d.income) },
      cashAndHYSA: n(d.cash),
      taxableBrokerage: n(d.brokerage),
      rothIRA: Math.round(n(d.retirement) * 0.25),
      traditional401k: Math.round(n(d.retirement) * 0.75),
      properties: [],
      monthlyDCA: n(d.monthlyInvest) > 0 ? [{ ticker: "MARKET", monthlyAmount: n(d.monthlyInvest) }] : [],
      annualRothContribution: 0,
      annual401kContributionRate: 0.06,
      employerMatchRate: 0.03,
      creditCardDebt: n(d.creditCard),
      studentLoanDebt: n(d.studentLoans),
      carLoanDebt: n(d.carLoan),
      otherDebt: n(d.otherDebt),
      riskTolerance: (d.risk || "growth") as UserProfile["riskTolerance"],
      primaryGoal: (d.goal || "wealth_accumulation") as UserProfile["primaryGoal"],
      targetRetirementAge: 65,
      inputMode: "quick",
    }
    setProfile(profile)
  }

  const canQ1 = !!d.age && !!d.situation
  const canQ2 = !!d.income
  const canQ3 = true
  const canQ4 = true
  const canQ5 = true
  const canQ6 = !!d.goal && !!d.risk

  const back = () => q === 1 ? onBack() : go(q - 1)

  return (
    <>
      {q === 1 && (
        <QuestionFrame qNum={1} total={6} question="Tell us about yourself"
          hint="This helps calibrate your score against the right peer group."
          onBack={back} onNext={() => go(2)} canAdvance={canQ1} direction={dir}>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-[#8b9bb8] block mb-2">Your age</label>
              <input
                autoFocus
                className="w-28 text-center rounded-xl border border-[#2a3050] bg-[#0f1117] px-4 py-3.5 text-[#f0f4ff] text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-[#4f9dff] transition-all"
                value={d.age} placeholder="—"
                inputMode="numeric" maxLength={3}
                onChange={(e) => set("age", e.target.value.replace(/\D/g, ""))}
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-[#8b9bb8] block mb-2">Your situation</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SITUATIONS.map((s) => (
                  <CardOption key={s.value} icon={s.icon} label={s.label} desc={s.desc}
                    selected={d.situation === s.value}
                    onClick={() => set("situation", s.value)} />
                ))}
              </div>
            </div>
          </div>
        </QuestionFrame>
      )}

      {q === 2 && (
        <QuestionFrame qNum={2} total={6}
          question={d.situation === "married" || d.situation === "family" ? "What's your combined household income?" : "What's your annual income?"}
          hint="Include salary, bonuses, and any regular additional income. Estimates are fine."
          onBack={back} onNext={() => go(3)} canAdvance={canQ2} direction={dir}>
          <MoneyInput label="Annual gross income" placeholder="95,000"
            hint={d.situation === "married" || d.situation === "family" ? "Combined income for both partners" : "Your total annual compensation"}
            value={d.income} onChange={(v) => set("income", v)} autoFocus />
        </QuestionFrame>
      )}

      {q === 3 && (
        <QuestionFrame qNum={3} total={6} question="What have you built so far?"
          hint="Round numbers are fine — this is for your score calculation only."
          onBack={back} onNext={() => go(4)} canAdvance={canQ3} direction={dir}>
          <div className="space-y-3">
            <MoneyInput label="Cash & savings (checking, HYSA)" placeholder="15,000" value={d.cash} onChange={(v) => set("cash", v)} autoFocus />
            <MoneyInput label="Investments (brokerage, stocks, ETFs)" placeholder="25,000" value={d.brokerage} onChange={(v) => set("brokerage", v)} />
            <MoneyInput label="Retirement accounts (401k + IRA combined)" placeholder="60,000" value={d.retirement} onChange={(v) => set("retirement", v)} />
          </div>
        </QuestionFrame>
      )}

      {q === 4 && (
        <QuestionFrame qNum={4} total={6} question="How much do you invest each month?"
          hint="Include 401(k) contributions, IRA deposits, and any recurring investments."
          onBack={back} onNext={() => go(5)} canAdvance={canQ4} direction={dir}>
          <MoneyInput label="Monthly investment / savings amount" placeholder="500" value={d.monthlyInvest} onChange={(v) => set("monthlyInvest", v)} autoFocus />
          <p className="text-xs text-[#4a5568] mt-3">Enter $0 if you're not currently investing regularly — that's okay, your score will reflect where to start.</p>
        </QuestionFrame>
      )}

      {q === 5 && (
        <QuestionFrame qNum={5} total={6} question="What does your debt look like?"
          hint="Excluding any mortgage. Enter 0 if you have none."
          onBack={back} onNext={() => go(6)} canAdvance={canQ5} direction={dir}>
          <div className="grid grid-cols-2 gap-3">
            <MoneyInput label="Credit cards" placeholder="0" value={d.creditCard} onChange={(v) => set("creditCard", v)} autoFocus />
            <MoneyInput label="Student loans" placeholder="0" value={d.studentLoans} onChange={(v) => set("studentLoans", v)} />
            <MoneyInput label="Car loan" placeholder="0" value={d.carLoan} onChange={(v) => set("carLoan", v)} />
            <MoneyInput label="Other debt" placeholder="0" value={d.otherDebt} onChange={(v) => set("otherDebt", v)} />
          </div>
        </QuestionFrame>
      )}

      {q === 6 && (
        <QuestionFrame qNum={6} total={6} question="What are you working toward?"
          onBack={back} onNext={submit} canAdvance={canQ6} nextLabel="Get My Score" direction={dir}>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-[#8b9bb8] block mb-2">Primary goal</label>
              <div className="grid grid-cols-2 gap-2">
                {GOALS.map((g) => (
                  <CardOption key={g.value} icon={g.icon} label={g.label} desc={g.desc}
                    selected={d.goal === g.value} onClick={() => set("goal", g.value)} />
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-semibold text-[#8b9bb8] block mb-2">Risk tolerance</label>
              <div className="grid grid-cols-2 gap-2">
                {RISKS.map((r) => (
                  <CardOption key={r.value} icon={r.icon} label={r.label} desc={r.desc}
                    selected={d.risk === r.value} onClick={() => set("risk", r.value)}
                    accent="#9b6dff" />
                ))}
              </div>
            </div>
          </div>
        </QuestionFrame>
      )}
    </>
  )
}

// ─── Detailed Mode (6 steps) ──────────────────────────────────────────────────

const DETAILED_STEPS = ["About You", "Income", "Accounts", "Real Estate", "Contributions", "Goals"]

function DetailedField({ label, value, onChange, placeholder, type = "text", hint }: {
  label: string; value: string; onChange: (v: string) => void
  placeholder?: string; type?: string; hint?: string
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold text-[#8b9bb8] uppercase tracking-wide">{label}</label>
      {hint && <p className="text-xs text-[#4a5568]">{hint}</p>}
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} type={type} />
    </div>
  )
}

function DetailedSelect({ label, value, onChange, options, hint }: {
  label: string; value: string; onChange: (v: string) => void
  options: { value: string; label: string }[]; hint?: string
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-semibold text-[#8b9bb8] uppercase tracking-wide">{label}</label>
      {hint && <p className="text-xs text-[#4a5568]">{hint}</p>}
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-[#2a3050] bg-[#0f1117] px-4 py-3 text-[#f0f4ff] focus:outline-none focus:ring-2 focus:ring-[#4f9dff] text-sm">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

function DetailedMode({ onBack }: { onBack: () => void }) {
  const { setProfile } = useUserProfile()
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)

  const [basics, setBasics] = useState({ age: "", maritalStatus: "single", numDependents: "0" })
  const [income, setIncome] = useState({
    baseSalary: "", raiseRate: "3", bonusType: "percentage", bonusValue: "",
    hasEquity: false, equityValue: "", equityType: "rsu",
    spouseEnabled: false, spouseSalary: "", spouseBonusValue: "",
  })
  const [accounts, setAccounts] = useState({
    cashAndHYSA: "", taxableBrokerage: "", rothIRA: "", traditional401k: "",
    hsa: "", stockOptions: "", crypto: "",
  })
  const [properties, setProperties] = useState<Partial<RealProperty>[]>([])
  const [contribs, setContribs] = useState({
    dcaPositions: [{ ticker: "", monthlyAmount: "" }] as { ticker: string; monthlyAmount: string }[],
    annualRothContribution: "", annual401kRate: "6", employerMatch: "3",
    creditCardDebt: "", studentLoanDebt: "", carLoanDebt: "", otherDebt: "",
  })
  const [goals, setGoals] = useState({ riskTolerance: "growth", primaryGoal: "wealth_accumulation", retirementAge: "65" })

  function go(next: number) { setDir(next > step ? 1 : -1); setStep(next) }

  function submit() {
    const dcaPositions: DCAPosition[] = contribs.dcaPositions
      .filter((p) => n(p.monthlyAmount) > 0)
      .map((p) => ({ ticker: p.ticker.toUpperCase() || "MARKET", monthlyAmount: n(p.monthlyAmount) }))

    setProfile({
      age: n(basics.age),
      maritalStatus: basics.maritalStatus as UserProfile["maritalStatus"],
      numDependents: n(basics.numDependents),
      primaryIncome: {
        baseSalary: n(income.baseSalary),
        annualRaiseRate: n(income.raiseRate) / 100,
        bonus: n(income.bonusValue) > 0
          ? { type: income.bonusType as "percentage" | "fixed", value: income.bonusType === "percentage" ? n(income.bonusValue) / 100 : n(income.bonusValue) }
          : undefined,
        equityComp: income.hasEquity && n(income.equityValue) > 0
          ? { type: income.equityType as "rsu" | "options", annualGrantValue: n(income.equityValue) }
          : undefined,
      },
      spouseIncome: income.spouseEnabled && n(income.spouseSalary) > 0
        ? { baseSalary: n(income.spouseSalary), bonus: n(income.spouseBonusValue) > 0 ? { type: "percentage", value: n(income.spouseBonusValue) / 100 } : undefined }
        : undefined,
      cashAndHYSA: n(accounts.cashAndHYSA),
      taxableBrokerage: n(accounts.taxableBrokerage),
      rothIRA: n(accounts.rothIRA),
      traditional401k: n(accounts.traditional401k),
      hsa: n(accounts.hsa) || undefined,
      stockOptions: n(accounts.stockOptions) || undefined,
      crypto: n(accounts.crypto) || undefined,
      properties: properties.filter((p) => p.currentValue).map((p) => p as RealProperty),
      monthlyDCA: dcaPositions,
      annualRothContribution: n(contribs.annualRothContribution),
      annual401kContributionRate: n(contribs.annual401kRate) / 100,
      employerMatchRate: n(contribs.employerMatch) / 100,
      creditCardDebt: n(contribs.creditCardDebt),
      studentLoanDebt: n(contribs.studentLoanDebt),
      carLoanDebt: n(contribs.carLoanDebt),
      otherDebt: n(contribs.otherDebt),
      riskTolerance: goals.riskTolerance as UserProfile["riskTolerance"],
      primaryGoal: goals.primaryGoal as UserProfile["primaryGoal"],
      targetRetirementAge: n(goals.retirementAge),
      inputMode: "detailed",
    })
  }

  const stepContent = [
    // 0 — About you
    <div key="0" className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <DetailedField label="Your age" value={basics.age} onChange={(v) => setBasics(b => ({ ...b, age: v }))} placeholder="32" type="number" />
        <DetailedField label="Dependents" value={basics.numDependents} onChange={(v) => setBasics(b => ({ ...b, numDependents: v }))} placeholder="0" type="number" hint="Children or others you support" />
      </div>
      <div>
        <label className="text-xs font-semibold text-[#8b9bb8] uppercase tracking-wide block mb-2">Household type</label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { value: "single", label: "Single" },
            { value: "married", label: "Married / Partner" },
            { value: "domestic_partner", label: "Domestic Partner" },
          ].map((opt) => (
            <button key={opt.value}
              onClick={() => { setBasics(b => ({ ...b, maritalStatus: opt.value })); setIncome(i => ({ ...i, spouseEnabled: opt.value !== "single" })) }}
              className={`py-2.5 px-3 rounded-xl border text-sm font-medium transition-all ${basics.maritalStatus === opt.value ? "border-[#4f9dff] bg-[#0d1a2e] text-[#4f9dff]" : "border-[#2a3050] text-[#8b9bb8] hover:border-[#4f9dff]/40"}`}>
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>,

    // 1 — Income
    <div key="1" className="space-y-4">
      <DetailedField label="Annual base salary" value={income.baseSalary} onChange={(v) => setIncome(i => ({ ...i, baseSalary: v }))} placeholder="90,000" />
      <div className="grid grid-cols-2 gap-3">
        <DetailedSelect label="Bonus type" value={income.bonusType}
          onChange={(v) => setIncome(i => ({ ...i, bonusType: v }))}
          options={[{ value: "percentage", label: "% of salary" }, { value: "fixed", label: "Fixed amount" }]} />
        <DetailedField label={income.bonusType === "percentage" ? "Bonus %" : "Bonus $"} value={income.bonusValue}
          onChange={(v) => setIncome(i => ({ ...i, bonusValue: v }))} placeholder={income.bonusType === "percentage" ? "10" : "5,000"} />
      </div>
      <label className="flex items-center gap-2.5 cursor-pointer select-none">
        <input type="checkbox" checked={income.hasEquity} onChange={(e) => setIncome(i => ({ ...i, hasEquity: e.target.checked }))}
          className="w-4 h-4 rounded accent-[#4f9dff]" />
        <span className="text-sm text-[#8b9bb8]">I receive equity compensation (RSUs / stock options)</span>
      </label>
      {income.hasEquity && (
        <div className="grid grid-cols-2 gap-3 pl-6 border-l-2 border-[#4f9dff]/30">
          <DetailedSelect label="Equity type" value={income.equityType}
            onChange={(v) => setIncome(i => ({ ...i, equityType: v }))}
            options={[{ value: "rsu", label: "RSUs" }, { value: "options", label: "Options" }, { value: "stock_grants", label: "Stock Grants" }]} />
          <DetailedField label="Annual grant value" value={income.equityValue} onChange={(v) => setIncome(i => ({ ...i, equityValue: v }))} placeholder="20,000" />
        </div>
      )}
      {income.spouseEnabled && (
        <div className="pt-3 border-t border-[#2a3050] space-y-3">
          <p className="text-xs font-semibold text-[#8b9bb8] uppercase tracking-wide">Spouse / Partner income</p>
          <div className="grid grid-cols-2 gap-3">
            <DetailedField label="Annual salary" value={income.spouseSalary} onChange={(v) => setIncome(i => ({ ...i, spouseSalary: v }))} placeholder="75,000" />
            <DetailedField label="Bonus % of salary" value={income.spouseBonusValue} onChange={(v) => setIncome(i => ({ ...i, spouseBonusValue: v }))} placeholder="8" />
          </div>
        </div>
      )}
    </div>,

    // 2 — Accounts
    <div key="2" className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <DetailedField label="Cash & high-yield savings" value={accounts.cashAndHYSA} onChange={(v) => setAccounts(a => ({ ...a, cashAndHYSA: v }))} placeholder="20,000" />
        <DetailedField label="Taxable brokerage" value={accounts.taxableBrokerage} onChange={(v) => setAccounts(a => ({ ...a, taxableBrokerage: v }))} placeholder="45,000" />
        <DetailedField label="Roth IRA — combined" value={accounts.rothIRA} onChange={(v) => setAccounts(a => ({ ...a, rothIRA: v }))} placeholder="35,000" />
        <DetailedField label="401(k) / 403(b) — combined" value={accounts.traditional401k} onChange={(v) => setAccounts(a => ({ ...a, traditional401k: v }))} placeholder="80,000" />
      </div>
      <div className="pt-2 border-t border-[#2a3050]">
        <p className="text-xs font-semibold text-[#8b9bb8] uppercase tracking-wide mb-2">Optional</p>
        <div className="grid grid-cols-3 gap-3">
          <DetailedField label="HSA" value={accounts.hsa} onChange={(v) => setAccounts(a => ({ ...a, hsa: v }))} placeholder="8,000" />
          <DetailedField label="Stock options" value={accounts.stockOptions} onChange={(v) => setAccounts(a => ({ ...a, stockOptions: v }))} placeholder="0" />
          <DetailedField label="Crypto" value={accounts.crypto} onChange={(v) => setAccounts(a => ({ ...a, crypto: v }))} placeholder="0" />
        </div>
      </div>
    </div>,

    // 3 — Real estate
    <div key="3" className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-[#8b9bb8] uppercase tracking-wide">Properties</p>
        <Button size="sm" variant="secondary" onClick={() => setProperties(p => [...p, { label: "Property", type: "rental", currentValue: 0, mortgageBalance: 0, interestRate: 0.07, monthlyPayment: 0 }])}>
          <Plus size={13} /> Add Property
        </Button>
      </div>
      {properties.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#2a3050] py-8 text-center text-sm text-[#4a5568]">
          No properties — click &quot;Add Property&quot; if you own real estate
        </div>
      ) : properties.map((prop, i) => (
        <div key={i} className="rounded-xl border border-[#2a3050] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <DetailedSelect label="Type" value={prop.type ?? "rental"}
              onChange={(v) => setProperties(ps => ps.map((p, j) => j === i ? { ...p, type: v as RealProperty["type"] } : p))}
              options={[{ value: "primary", label: "Primary Home" }, { value: "rental", label: "Rental" }, { value: "vacation", label: "Vacation" }]} />
            <button onClick={() => setProperties(ps => ps.filter((_, j) => j !== i))}
              className="text-[#ff4d6d] hover:text-[#ff7090] ml-3 mt-5 transition-colors">
              <Trash2 size={15} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <DetailedField label="Current value" value={String(prop.currentValue || "")} onChange={(v) => setProperties(ps => ps.map((p, j) => j === i ? { ...p, currentValue: parseFloat(v) || 0 } : p))} placeholder="350,000" />
            <DetailedField label="Mortgage balance" value={String(prop.mortgageBalance || "")} onChange={(v) => setProperties(ps => ps.map((p, j) => j === i ? { ...p, mortgageBalance: parseFloat(v) || 0 } : p))} placeholder="220,000" />
            <DetailedField label="Interest rate (%)" value={String(prop.interestRate ? prop.interestRate * 100 : "")} onChange={(v) => setProperties(ps => ps.map((p, j) => j === i ? { ...p, interestRate: (parseFloat(v) || 0) / 100 } : p))} placeholder="6.5" />
            <DetailedField label="Monthly payment" value={String(prop.monthlyPayment || "")} onChange={(v) => setProperties(ps => ps.map((p, j) => j === i ? { ...p, monthlyPayment: parseFloat(v) || 0 } : p))} placeholder="1,800" />
            {prop.type === "rental" && (
              <DetailedField label="Monthly rent income" value={String(prop.monthlyRentalIncome || "")} onChange={(v) => setProperties(ps => ps.map((p, j) => j === i ? { ...p, monthlyRentalIncome: parseFloat(v) || 0 } : p))} placeholder="2,200" />
            )}
          </div>
        </div>
      ))}
    </div>,

    // 4 — Contributions & debt
    <div key="4" className="space-y-4">
      <div>
        <p className="text-xs font-semibold text-[#8b9bb8] uppercase tracking-wide mb-2">Monthly DCA positions</p>
        <div className="space-y-2">
          {contribs.dcaPositions.map((pos, i) => (
            <div key={i} className="grid grid-cols-5 gap-2 items-center">
              <Input className="col-span-2 uppercase text-sm" value={pos.ticker}
                onChange={(e) => setContribs(c => ({ ...c, dcaPositions: c.dcaPositions.map((p, j) => j === i ? { ...p, ticker: e.target.value.toUpperCase() } : p) }))}
                placeholder="Ticker" />
              <span className="text-[#4a5568] text-center text-sm">$/mo</span>
              <Input className="col-span-2 text-sm" type="number" value={pos.monthlyAmount}
                onChange={(e) => setContribs(c => ({ ...c, dcaPositions: c.dcaPositions.map((p, j) => j === i ? { ...p, monthlyAmount: e.target.value } : p) }))}
                placeholder="500" />
            </div>
          ))}
          <button onClick={() => setContribs(c => ({ ...c, dcaPositions: [...c.dcaPositions, { ticker: "", monthlyAmount: "" }] }))}
            className="text-xs text-[#4f9dff] hover:text-[#7ab8ff] flex items-center gap-1 transition-colors">
            <Plus size={12} /> Add position
          </button>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <DetailedField label="Annual Roth contrib." value={contribs.annualRothContribution} onChange={(v) => setContribs(c => ({ ...c, annualRothContribution: v }))} placeholder="7,500" hint="2026 limit: $7,500" />
        <DetailedField label="401k rate %" value={contribs.annual401kRate} onChange={(v) => setContribs(c => ({ ...c, annual401kRate: v }))} placeholder="10" />
        <DetailedField label="Employer match %" value={contribs.employerMatch} onChange={(v) => setContribs(c => ({ ...c, employerMatch: v }))} placeholder="4" />
      </div>
      <div className="pt-2 border-t border-[#2a3050]">
        <p className="text-xs font-semibold text-[#8b9bb8] uppercase tracking-wide mb-2">Non-mortgage debt</p>
        <div className="grid grid-cols-2 gap-3">
          <DetailedField label="Credit cards" value={contribs.creditCardDebt} onChange={(v) => setContribs(c => ({ ...c, creditCardDebt: v }))} placeholder="0" />
          <DetailedField label="Student loans" value={contribs.studentLoanDebt} onChange={(v) => setContribs(c => ({ ...c, studentLoanDebt: v }))} placeholder="0" />
          <DetailedField label="Car loan" value={contribs.carLoanDebt} onChange={(v) => setContribs(c => ({ ...c, carLoanDebt: v }))} placeholder="0" />
          <DetailedField label="Other debt" value={contribs.otherDebt} onChange={(v) => setContribs(c => ({ ...c, otherDebt: v }))} placeholder="0" />
        </div>
      </div>
    </div>,

    // 5 — Goals & risk
    <div key="5" className="space-y-4">
      <div>
        <label className="text-xs font-semibold text-[#8b9bb8] uppercase tracking-wide block mb-2">Primary goal</label>
        <div className="grid grid-cols-2 gap-2">
          {GOALS.map((g) => (
            <CardOption key={g.value} icon={g.icon} label={g.label} desc={g.desc}
              selected={goals.primaryGoal === g.value}
              onClick={() => setGoals(gs => ({ ...gs, primaryGoal: g.value }))} />
          ))}
        </div>
      </div>
      <div>
        <label className="text-xs font-semibold text-[#8b9bb8] uppercase tracking-wide block mb-2">Risk tolerance</label>
        <div className="grid grid-cols-2 gap-2">
          {RISKS.map((r) => (
            <CardOption key={r.value} icon={r.icon} label={r.label} desc={r.desc}
              selected={goals.riskTolerance === r.value}
              onClick={() => setGoals(gs => ({ ...gs, riskTolerance: r.value }))}
              accent="#9b6dff" />
          ))}
        </div>
      </div>
      <DetailedField label="Target retirement age" value={goals.retirementAge}
        onChange={(v) => setGoals(g => ({ ...g, retirementAge: v }))} placeholder="65" type="number" />
    </div>,
  ]

  return (
    <div className="space-y-5">
      {/* Step indicator */}
      <div className="flex gap-1.5 items-center">
        {DETAILED_STEPS.map((label, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <div className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold transition-all ${
              i < step ? "bg-[#4f9dff] text-white" : i === step ? "bg-[#4f9dff] text-white ring-4 ring-[#4f9dff]/20" : "bg-[#2a3050] text-[#4a5568]"
            }`}>
              {i < step ? <Check size={11} /> : i + 1}
            </div>
            <span className={`text-xs font-medium hidden sm:block ${i === step ? "text-[#f0f4ff]" : "text-[#4a5568]"}`}>{label}</span>
            {i < DETAILED_STEPS.length - 1 && <div className={`w-4 h-px ${i < step ? "bg-[#4f9dff]" : "bg-[#2a3050]"}`} />}
          </div>
        ))}
      </div>

      {/* Step content */}
      <AnimatePresence mode="wait" custom={dir}>
        <motion.div key={step} custom={dir}
          initial={{ opacity: 0, x: dir * 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: dir * -24 }}
          transition={{ duration: 0.2 }}>
          {stepContent[step]}
        </motion.div>
      </AnimatePresence>

      {/* Nav */}
      <div className="flex items-center justify-between pt-2 border-t border-[#1a1f2e]">
        <button onClick={step === 0 ? onBack : () => go(step - 1)}
          className="flex items-center gap-1.5 text-sm text-[#8b9bb8] hover:text-[#f0f4ff] transition-colors">
          <ChevronLeft size={15} /> Back
        </button>
        {step < 5 ? (
          <Button onClick={() => go(step + 1)}>
            Continue <ChevronRight size={15} />
          </Button>
        ) : (
          <Button onClick={submit} disabled={!basics.age}>
            <Sparkles size={15} /> Get My Score
          </Button>
        )}
      </div>
    </div>
  )
}

// ─── Sample Profiles ──────────────────────────────────────────────────────────

const LIFE_STAGES = [
  { id: "all", label: "All" },
  { id: "young", label: "Young & Starting" },
  { id: "building", label: "Building Wealth" },
  { id: "family", label: "Families" },
  { id: "advanced", label: "Advanced" },
]

function getStage(id: string): string {
  const youngIds = ["recentGrad", "collegeSenior", "nurseNewGrad", "sideHustler"]
  const buildingIds = ["starter", "fireSeeker", "coupleNoKids", "inheritanceRecipient"]
  const familyIds = ["youngFamily", "middleClassCouple", "singleParent", "teacherPublicSector"]
  const advancedIds = ["highAchiever", "ultraWealthy", "techExecutive", "militaryVet", "smallBizOwner", "debtClimber", "divorcedReset", "preRetiree", "lateStartRetiree"]
  if (youngIds.includes(id)) return "young"
  if (buildingIds.includes(id)) return "building"
  if (familyIds.includes(id)) return "family"
  if (advancedIds.includes(id)) return "advanced"
  return "building"
}

function SampleProfiles({ onSelect }: { onSelect: (id: string) => void }) {
  const [filter, setFilter] = useState("all")
  const entries = Object.entries(PERSONAS)
  const filtered = filter === "all" ? entries : entries.filter(([id]) => getStage(id) === filter)

  return (
    <div className="space-y-4">
      {/* Filter tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {LIFE_STAGES.map((s) => (
          <button key={s.id} onClick={() => setFilter(s.id)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              filter === s.id ? "bg-[#4f9dff] text-white" : "bg-[#1a1f2e] text-[#8b9bb8] border border-[#2a3050] hover:border-[#4f9dff]/40"
            }`}>
            {s.label}
          </button>
        ))}
      </div>

      {/* Persona grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
        <AnimatePresence>
          {filtered.map(([id, p]) => (
            <motion.button key={id} layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              onClick={() => onSelect(id)}
              className="text-left rounded-2xl border border-[#2a3050] bg-[#1a1f2e] p-4 hover:border-[#4f9dff] hover:bg-[#1e2640] transition-all group"
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{p.emoji}</span>
                <div>
                  <div className="font-semibold text-sm text-[#f0f4ff] group-hover:text-[#4f9dff] transition-colors leading-tight">
                    {p.label}
                  </div>
                  <div className="text-xs text-[#4a5568]">Age {p.profile.age}</div>
                </div>
                <ArrowRight size={14} className="ml-auto text-[#2a3050] group-hover:text-[#4f9dff] transition-colors" />
              </div>
              <p className="text-xs text-[#8b9bb8] leading-relaxed">{p.description}</p>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      <p className="text-xs text-[#4a5568] text-center">{filtered.length} profiles — click any to see their full financial health score</p>
    </div>
  )
}

// ─── Main ──────────────────────────────────────────────────────────────────────

export default function AssessmentFlow() {
  const [mode, setMode] = useState<Mode>("pick")
  const { setProfile } = useUserProfile()

  function handlePersonaSelect(id: string) {
    const persona = PERSONAS[id]
    if (persona) setProfile({ ...persona.profile })
  }

  return (
    <AnimatePresence mode="wait">
      {mode === "pick" && (
        <motion.div key="pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="space-y-6">
          <div className="text-center">
            <h2 className="text-xl font-black text-[#f0f4ff]">How would you like to get your score?</h2>
            <p className="text-sm text-[#8b9bb8] mt-1">Choose the path that fits you best.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Quick Score */}
            <button onClick={() => setMode("quick")}
              className="group text-left rounded-2xl border border-[#4f9dff]/30 bg-gradient-to-b from-[#0d1a2e] to-[#0f1117] p-5 hover:border-[#4f9dff] hover:from-[#0f1e35] transition-all">
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">⚡</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#4f9dff]/20 text-[#4f9dff]">2 MIN</span>
              </div>
              <div className="font-bold text-[#f0f4ff] group-hover:text-[#4f9dff] transition-colors mb-1">Quick Score</div>
              <div className="text-xs text-[#8b9bb8] leading-relaxed mb-3">6 focused questions, one at a time. Great for most people.</div>
              <div className="text-xs text-[#4a5568] space-y-1">
                <div>✓ Income & savings</div>
                <div>✓ Debt snapshot</div>
                <div>✓ Goal & risk profile</div>
              </div>
            </button>

            {/* Full Profile — recommended */}
            <button onClick={() => setMode("detailed")}
              className="group text-left rounded-2xl border border-[#9b6dff]/50 bg-gradient-to-b from-[#150d2e] to-[#0f1117] p-5 hover:border-[#9b6dff] hover:from-[#1a0f35] transition-all relative">
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-[#9b6dff] text-white">MOST ACCURATE</span>
              </div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">🔬</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#9b6dff]/20 text-[#9b6dff]">5 MIN</span>
              </div>
              <div className="font-bold text-[#f0f4ff] group-hover:text-[#9b6dff] transition-colors mb-1">Full Profile</div>
              <div className="text-xs text-[#8b9bb8] leading-relaxed mb-3">Comprehensive 6-step form for a precise, detailed score.</div>
              <div className="text-xs text-[#4a5568] space-y-1">
                <div>✓ Income + bonuses + RSUs</div>
                <div>✓ Real estate & DCA</div>
                <div>✓ All accounts & debt</div>
              </div>
            </button>

            {/* Sample Profiles */}
            <button onClick={() => setMode("samples")}
              className="group text-left rounded-2xl border border-[#00d4aa]/30 bg-gradient-to-b from-[#003d30]/40 to-[#0f1117] p-5 hover:border-[#00d4aa] hover:from-[#003d30]/60 transition-all">
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">👥</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00d4aa]/20 text-[#00d4aa]">INSTANT</span>
              </div>
              <div className="font-bold text-[#f0f4ff] group-hover:text-[#00d4aa] transition-colors mb-1">Sample Profiles</div>
              <div className="text-xs text-[#8b9bb8] leading-relaxed mb-3">20 realistic profiles across every life stage.</div>
              <div className="text-xs text-[#4a5568] space-y-1">
                <div>✓ No data entry needed</div>
                <div>✓ Great for exploring</div>
                <div>✓ Ages 21–61</div>
              </div>
            </button>
          </div>
        </motion.div>
      )}

      {mode === "quick" && (
        <motion.div key="quick" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
          <QuickMode onBack={() => setMode("pick")} />
        </motion.div>
      )}

      {mode === "detailed" && (
        <motion.div key="detailed" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
          <DetailedMode onBack={() => setMode("pick")} />
        </motion.div>
      )}

      {mode === "samples" && (
        <motion.div key="samples" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
          className="space-y-4">
          <button onClick={() => setMode("pick")}
            className="flex items-center gap-1.5 text-sm text-[#8b9bb8] hover:text-[#f0f4ff] transition-colors">
            <ChevronLeft size={15} /> Back
          </button>
          <SampleProfiles onSelect={handlePersonaSelect} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
