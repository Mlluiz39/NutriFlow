"use client"

import { useState, useEffect } from "react"
import { AppShell } from "@/components/layout/app-shell"
import { Logo } from "@/components/layout/app-header"
import { BottomNavSpacer } from "@/components/layout/bottom-nav"
import { cn } from "@/lib/utils"
import Link from "next/link"
import pb from "@/lib/pocketbase"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"

interface Meal {
  tipo: string
  titulo: string
  ingredientes: string[]
  macros: { kcal: number; prot: number; carb: number; gor: number }
}

export default function MealPlansPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [meals, setMeals] = useState<Meal[]>([])
  const [planCalorias, setPlanCalorias] = useState(0)
  const [planProteinas, setPlanProteinas] = useState(0)
  const [hasPlan, setHasPlan] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }
    loadTodayPlan()
  }, [user])

  const loadTodayPlan = async () => {
    if (!user) return
    setLoading(true)
    try {
      const today = new Date().toISOString().split("T")[0]
      const plans = await pb.collection("meal_plans").getList(1, 1, {
        filter: `user_id = "${user.id}" && data >= "${today}"`,
        sort: "-created",
      })

      if (plans.items.length > 0) {
        const p = plans.items[0] as any
        setPlanCalorias(p.calorias || 0)
        setPlanProteinas(p.proteinas || 0)
        setHasPlan(true)

        // Load associated meals
        const mealsResult = await pb.collection("meals").getList(1, 10, {
          filter: `plan_id = "${p.id}"`,
          sort: "created",
        })

        const loadedMeals: Meal[] = mealsResult.items.map((m: any) => {
          let ingredientes: string[] = []
          let macros = { kcal: 0, prot: 0, carb: 0, gor: 0 }
          try {
            ingredientes = typeof m.ingredientes === "string" ? JSON.parse(m.ingredientes) : (m.ingredientes || [])
          } catch (e) {}
          try {
            macros = typeof m.macros === "string" ? JSON.parse(m.macros) : (m.macros || macros)
          } catch (e) {}
          return {
            tipo: m.tipo_refeicao || "",
            titulo: m.titulo || m.tipo_refeicao || "",
            ingredientes,
            macros,
          }
        })
        setMeals(loadedMeals)
      } else {
        setHasPlan(false)
        setMeals([])
      }
    } catch (err) {
      console.error("Erro ao carregar plano:", err)
    } finally {
      setLoading(false)
    }
  }

  const generatePlanWithAI = async () => {
    if (!user) return
    setGenerating(true)
    try {
      // 1. Fetch user profile
      const profiles = await pb.collection("profiles").getList(1, 1, {
        filter: `user_id = "${user.id}"`,
      })
      if (profiles.items.length === 0) {
        alert("Perfil não encontrado. Conclua o Onboarding primeiro.")
        router.push("/onboarding")
        return
      }
      const profile = profiles.items[0]

      // 2. Fetch today's symptoms (optional)
      let symptomsText = ""
      try {
        const today = new Date().toISOString().split("T")[0]
        const symptomsLogs = await pb.collection("symptoms_logs").getList(1, 1, {
          filter: `user_id = "${user.id}" && data >= "${today}"`,
          sort: "-created",
        })
        if (symptomsLogs.items.length > 0) {
          const s = symptomsLogs.items[0] as any
          const syms = []
          if (s.nausea > 1) syms.push("Náusea moderada/intensa")
          if (s.reflux > 1) syms.push("Refluxo")
          if (s.constipacao > 1) syms.push("Constipação")
          symptomsText = syms.join(", ")
        }
      } catch (e) {}

      // 3. Call Gemini API
      const res = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, symptoms: symptomsText }),
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || "Erro na API de IA")
      }

      const data = await res.json()

      // 4. Save plan header to meal_plans
      const newPlan = await pb.collection("meal_plans").create({
        user_id: user.id,
        data: new Date().toISOString(),
        calorias: data.calorias_totais || 0,
        proteinas: data.proteinas_totais || 0,
      })

      // 5. Save each meal to meals table
      if (data.refeicoes && Array.isArray(data.refeicoes)) {
        for (const meal of data.refeicoes) {
          try {
            await pb.collection("meals").create({
              plan_id: newPlan.id,
              tipo_refeicao: meal.tipo,
              titulo: meal.titulo,
              ingredientes: JSON.stringify(meal.ingredientes),
              macros: JSON.stringify(meal.macros),
            })
          } catch (mealErr: any) {
            console.warn("Erro ao salvar refeição:", meal.tipo, mealErr?.data || mealErr)
          }
        }
      }

      // 6. Set state directly from AI response (doesn't depend on PB save success)
      setPlanCalorias(data.calorias_totais || 0)
      setPlanProteinas(data.proteinas_totais || 0)
      setMeals(data.refeicoes || [])
      setHasPlan(true)

    } catch (err: any) {
      console.error("Erro ao gerar cardápio:", err)
      alert("Erro ao gerar cardápio: " + err.message)
    } finally {
      setGenerating(false)
    }
  }

  if (loading) {
    return (
      <AppShell>
        <div className="app-header"><Logo /></div>
        <div className="flex items-center justify-center py-20">
          <div className="text-[var(--muted)] text-sm">Carregando cardápio...</div>
        </div>
        <BottomNavSpacer />
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="app-header">
        <Logo />
        <Link href="/dashboard" className="btn btn-sm btn-ghost">Voltar</Link>
      </div>

      <div className="page-title">
        <h1>Cardápio de Hoje</h1>
        <p>Refeições sob medida para o seu tratamento</p>
      </div>

      {!hasPlan ? (
        <div className="flex flex-col items-center justify-center py-10 text-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[var(--accent-bg)] text-[var(--accent)] flex items-center justify-center text-3xl mb-2">
            ✨
          </div>
          <h2 className="text-xl font-bold">Nenhum cardápio gerado hoje</h2>
          <p className="text-[var(--muted)] mb-4 text-sm max-w-[280px]">
            Nossa IA vai analisar seu perfil, seus sintomas e sua medicação para montar um cardápio personalizado com ingredientes acessíveis.
          </p>
          <button
            className="btn btn-primary btn-full flex justify-center items-center gap-2"
            onClick={generatePlanWithAI}
            disabled={generating}
          >
            {generating ? (
              <>
                <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
                Gerando cardápio com IA...
              </>
            ) : "✨ Gerar Cardápio com IA"}
          </button>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="nutrition-summary mb-4">
            <div className="row">
              <span className="label">Calorias do dia</span>
              <span><span className="val">{planCalorias}</span> <span className="target">kcal</span></span>
            </div>
            <div className="row mt-2">
              <span className="label">Proteína Total</span>
              <span><span className="val">{planProteinas}g</span></span>
            </div>
          </div>

          {/* Meal cards */}
          <div className="flex flex-col gap-3">
            {meals.map((meal, i) => (
              <div key={i} className="meal-card slide-up" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="meal-header">
                  <span className="meal-name font-bold">{meal.tipo}</span>
                  <span className="text-xs text-[var(--muted)]">{meal.titulo}</span>
                </div>
                <div className="meal-stats text-xs my-2 flex gap-3 flex-wrap text-[var(--muted)]">
                  <span>🔥 {meal.macros?.kcal || 0} kcal</span>
                  <span>🥩 {meal.macros?.prot || 0}g prot</span>
                  <span>🌾 {meal.macros?.carb || 0}g carb</span>
                  <span>🧈 {meal.macros?.gor || 0}g gor</span>
                </div>
                <ul className="meal-items text-sm list-disc list-inside space-y-1">
                  {(Array.isArray(meal.ingredientes) ? meal.ingredientes : []).map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="mt-6 mb-4 flex flex-col gap-2">
            <button
              className="btn btn-outline btn-full"
              onClick={() => {
                if (confirm("Gerar um novo cardápio para hoje?")) generatePlanWithAI()
              }}
              disabled={generating}
            >
              {generating ? "Gerando..." : "🔄 Gerar outro cardápio"}
            </button>
            <Link href="/recipes" className="btn btn-secondary btn-full text-center">
              📖 Explorar Receitas
            </Link>
          </div>
        </>
      )}

      <BottomNavSpacer />
    </AppShell>
  )
}
