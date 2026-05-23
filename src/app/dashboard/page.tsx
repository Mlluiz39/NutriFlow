"use client"

import { useState, useEffect } from "react"
import { AppShell } from "@/components/layout/app-shell"
import { AppHeader, StreakBadge } from "@/components/layout/app-header"
import { BottomNavSpacer } from "@/components/layout/bottom-nav"
import { cn } from "@/lib/utils"
import Link from "next/link"
import pb from "@/lib/pocketbase"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"

const checklistItems = [
  { id: "cafe", label: "Café da manhã registrado" },
  { id: "almoco", label: "Almoço registrado" },
  { id: "jantar", label: "Jantar registrado" },
  { id: "agua", label: "Beber 2L de água" },
  { id: "sintomas", label: "Sintomas registrados" },
  { id: "atividade", label: "30 min de atividade" },
]

interface ProfileData {
  peso_atual: number
  peso_meta: number
  altura: number
  medicamento: string
  dosagem: string
}

export default function DashboardPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [doneItems, setDoneItems] = useState<Set<string>>(new Set())
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [todaySymptoms, setTodaySymptoms] = useState<any>(null)

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }
    loadData()
  }, [user])

  const loadData = async () => {
    if (!user) return
    setLoading(true)
    try {
      // Load profile
      const profiles = await pb.collection("profiles").getList(1, 1, {
        filter: `user_id = "${user.id}"`,
      })
      if (profiles.items.length > 0) {
        setProfile(profiles.items[0] as any)
      } else {
        // Usuário não tem perfil concluído no banco, forçar onboarding!
        router.replace("/onboarding")
        return
      }

      // Load today's symptoms
      const today = new Date().toISOString().split("T")[0]
      try {
        const symptomsLogs = await pb.collection("symptoms_logs").getList(1, 1, {
          filter: `user_id = "${user.id}" && data >= "${today}"`,
          sort: "-created",
        })
        if (symptomsLogs.items.length > 0) {
          setTodaySymptoms(symptomsLogs.items[0])
          setDoneItems((prev) => new Set([...prev, "sintomas"]))
        }
      } catch {
        // No symptoms today yet
      }

      // Load today's meals checkin
      try {
        const mealPlans = await pb.collection("meal_plans").getList(1, 1, {
          filter: `user_id = "${user.id}" && data >= "${today}"`,
          sort: "-created",
        })
        if (mealPlans.items.length > 0) {
          const plan = mealPlans.items[0] as any
          // Mark done meals based on what exists
          const done = new Set<string>()
          if (plan.cafe_registrado) done.add("cafe")
          if (plan.almoco_registrado) done.add("almoco")
          if (plan.jantar_registrado) done.add("jantar")
          if (todaySymptoms) done.add("sintomas")
          setDoneItems(done)
        }
      } catch {
        // No meal plans for today
      }

    } catch (err) {
      console.error("Erro ao carregar dados:", err)
    } finally {
      setLoading(false)
    }
  }

  const toggleItem = (id: string) => {
    setDoneItems((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const adherence = Math.round((doneItems.size / checklistItems.length) * 100)

  const userName = user?.name || user?.email?.split("@")[0] || "Usuário"
  const pesoAtual = profile?.peso_atual ? `${profile.peso_atual.toFixed(1).replace(".", ",")} kg` : "—"
  const pesoMeta = profile?.peso_meta ? `${profile.peso_meta} kg` : "—"
  const pesoPerdido = profile?.peso_atual && profile?.peso_meta
    ? (profile.peso_meta - profile.peso_atual).toFixed(1)
    : null

  if (loading) {
    return (
      <AppShell>
        <div className="app-header">
          <AppHeader right={<StreakBadge days={0} />} />
        </div>
        <div className="flex items-center justify-center py-20">
          <div className="text-[var(--muted)] text-sm">Carregando...</div>
        </div>
        <BottomNavSpacer />
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="app-header">
        <AppHeader right={<StreakBadge days={doneItems.size} />} />
      </div>

      <div className="greeting mb-3">
        Olá, <strong>{userName}</strong> — aqui está seu resumo de hoje
      </div>

      {/* Highlight metric */}
      <div className="metric-highlight fade-in">
        <div className="big">{pesoAtual}</div>
        <div className="sub">
          {pesoPerdido && parseFloat(pesoPerdido) < 0
            ? `↓ ${Math.abs(parseFloat(pesoPerdido)).toFixed(1)} kg desde o início · `
            : ""}
          meta: {pesoMeta}
        </div>
      </div>

      {/* Metric row */}
      <div className="metric-row">
        <div className="metric-card">
          <div className="value" style={{ color: "var(--protein)" }}>
            {todaySymptoms ? `${todaySymptoms.hidratacao || 0}` : "—"}
          </div>
          <div className="label">Copos água</div>
          <div className="change change-flat">meta 8</div>
        </div>
        <div className="metric-card">
          <div className="value" style={{ color: "var(--hydration)" }}>
            {profile?.medicamento || "—"}
          </div>
          <div className="label">Medicamento</div>
          <div className="change change-flat">{profile?.dosagem || ""}</div>
        </div>
        <div className="metric-card">
          <div className="value" style={{ color: "var(--warning)" }}>
            {todaySymptoms ? todaySymptoms.nausea : "—"}
          </div>
          <div className="label">Náusea (0-3)</div>
          <div className="change change-flat">hoje</div>
        </div>
      </div>

      {/* Adherence checklist */}
      <div className="adherence-container">
        <div className="adherence-header">
          <span className="font-semibold">Check-in diário</span>
          <span className="adherence-pct">{adherence}%</span>
        </div>
        <div className="progress-bar mb-4">
          <div className="fill fill-success" style={{ width: `${adherence}%` }} />
        </div>

        {checklistItems.map((item) => {
          const done = doneItems.has(item.id)
          return (
            <div key={item.id} className="checklist-item">
              <div
                className={cn("check", done && "done")}
                onClick={() => toggleItem(item.id)}
              />
              <span className={cn("check-text", done && "done")}>{item.label}</span>
            </div>
          )
        })}
      </div>

      {/* Tip */}
      <div className="tip-card slide-up">
        <span className="tip-icon">💧</span>
        <div className="tip-text">
          <strong>Dica do dia:</strong> GLP-1 pode reduzir a sensação de sede. Tente beber água a cada refeição — um copo de 250ml no café, almoço e jantar já soma 750ml.
        </div>
      </div>

      {/* Next meals */}
      <h3 className="mb-3 font-semibold">Próximas refeições</h3>
      <div className="flex flex-col gap-2.5">
        <Link href="/meal-plans" className="nutri-card">
          <div className="icon" style={{ background: "var(--accent-bg)", color: "var(--accent-dim)" }}>C</div>
          <div className="info">
            <div className="title">Café da manhã</div>
            <div className="detail">{doneItems.has("cafe") ? "✓ Registrado" : "⏳ Pendente · ver sugestão"}</div>
          </div>
          <span className={cn("pill", doneItems.has("cafe") ? "pill-success" : "pill-accent")}>
            {doneItems.has("cafe") ? "OK" : "Ver"}
          </span>
        </Link>
        <Link href="/meal-plans" className="nutri-card">
          <div className="icon" style={{ background: "var(--warning-bg)", color: "var(--warning)" }}>A</div>
          <div className="info">
            <div className="title">Almoço</div>
            <div className="detail">{doneItems.has("almoco") ? "✓ Registrado" : "⏳ Pendente · ver sugestão"}</div>
          </div>
          <span className={cn("pill", doneItems.has("almoco") ? "pill-success" : "pill-accent")}>
            {doneItems.has("almoco") ? "OK" : "Ver"}
          </span>
        </Link>
        <Link href="/meal-plans" className="nutri-card">
          <div className="icon" style={{ background: "var(--border)", color: "var(--muted)" }}>J</div>
          <div className="info">
            <div className="title">Jantar</div>
            <div className="detail">{doneItems.has("jantar") ? "✓ Registrado" : "⏳ Pendente · ver sugestão"}</div>
          </div>
          <span className={cn("pill", doneItems.has("jantar") ? "pill-success" : "pill-accent")}>
            {doneItems.has("jantar") ? "OK" : "Ver"}
          </span>
        </Link>
      </div>

      <BottomNavSpacer />
    </AppShell>
  )
}
