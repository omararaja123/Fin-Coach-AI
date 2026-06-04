"use client"

import { createContext, useContext, useReducer, ReactNode } from "react"
import { UserProfile, FinancialHealthScore, WealthProjection } from "@/lib/types"
import { calculateFinancialHealth } from "@/lib/scoring"
import { calculateProjections } from "@/lib/projections"

interface AppState {
  profile: UserProfile | null
  healthScore: FinancialHealthScore | null
  projection: WealthProjection | null
  step: "landing" | "assessment" | "results"
}

type Action =
  | { type: "SET_PROFILE"; payload: UserProfile }
  | { type: "RESET" }

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "SET_PROFILE": {
      const profile = action.payload
      const healthScore = calculateFinancialHealth(profile)
      const projection = calculateProjections(profile)
      return { ...state, profile, healthScore, projection, step: "results" }
    }
    case "RESET":
      return { profile: null, healthScore: null, projection: null, step: "landing" }
    default:
      return state
  }
}

const initialState: AppState = {
  profile: null,
  healthScore: null,
  projection: null,
  step: "landing",
}

const UserProfileContext = createContext<{
  state: AppState
  setProfile: (profile: UserProfile) => void
  reset: () => void
} | null>(null)

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  return (
    <UserProfileContext.Provider
      value={{
        state,
        setProfile: (profile) => dispatch({ type: "SET_PROFILE", payload: profile }),
        reset: () => dispatch({ type: "RESET" }),
      }}
    >
      {children}
    </UserProfileContext.Provider>
  )
}

export function useUserProfile() {
  const ctx = useContext(UserProfileContext)
  if (!ctx) throw new Error("useUserProfile must be used within UserProfileProvider")
  return ctx
}
