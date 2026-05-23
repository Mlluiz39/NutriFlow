"use client"

import { useState, useEffect } from "react"
import { AppShell } from "@/components/layout/app-shell"
import { Logo } from "@/components/layout/app-header"
import { BottomNavSpacer } from "@/components/layout/bottom-nav"
import { cn } from "@/lib/utils"
import pb from "@/lib/pocketbase"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"

const symptoms = [
  { key: "nausea", name: "Náusea", labels: ["Nenhuma", "Leve", "Moderada", "Intensa"] },
  { key: "constipacao", name: "Constipação", labels: ["Nenhuma", "Leve", "Moderada", "Intensa"] },
  { key: "reflux", name: "Refluxo", labels: ["Nenhum", "Leve", "Moderado", "Intenso"] },
  { key: "fadiga", name: "Fadiga", labels: ["Nenhuma", "Leve", "Moderada", "Intensa"] },
  { key: "fome", name: "Fome", labels: ["Normal", "Leve", "Moderada", "Intensa"] },
]

const weekDays = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"]

function levelClass(level: number) {
  if (level === 0) return ""
  if (level === 1) return "low"
  if (level === 2) return "mid"
  return "high"
}

function trendIcon(values: number[]) {
  if (values.length < 2) return "→"
  const avg = values.reduce((a, b) => a + b, 0) / values.length
  const first = values.slice(0, 2).reduce((a, b) => a + b, 0) / 2
  if (avg < first) return "↓"
  if (avg > first) return "↑"
  return "→"
}

export default function SymptomsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [tab, setTab] = useState<"daily" | "weekly">("daily")
  const [sliders, setSliders] = useState<Record<string, number>>({
    nausea: 0, constipacao: 0, reflux: 0, fadiga: 0, fome: 0,
  })
  const [waterCups, setWaterCups] = useState(0)
  const [notes, setNotes] = useState("")
  const [saving, setSaving] = useState(false)
  const [savedToday, setSavedToday] = useState(false)
  const [todayRecordId, setTodayRecordId] = useState<string | null>(null)
  const [weeklyData, setWeeklyData] = useState<Record<string, number[]>>({})
  const [weeklyHydration, setWeeklyHydration] = useState<number[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }
    loadTodayData()
    loadWeeklyData()
  }, [user])

  const loadTodayData = async () => {
    if (!user) return
    try {
      const today = new Date().toISOString().split("T")[0]
      const result = await pb.collection("symptoms_logs").getList(1, 1, {
        filter: `user_id = "${user.id}" && data >= "${today}"`,
        sort: "-created",
      })
      if (result.items.length > 0) {
        const record = result.items[0] as any
        setTodayRecordId(record.id)
        setSavedToday(true)
        setSliders({
          nausea: record.nausea || 0,
          constipacao: record.constipacao || 0,
          reflux: record.reflux || 0,
          fadiga: record.fadiga || 0,
          fome: record.fome || 0,
        })
        setWaterCups(record.hidratacao || 0)
        setNotes(record.notas || "")
      }
    } catch (err) {
      console.error("Erro ao carregar sintomas de hoje:", err)
    } finally {
      setLoading(false)
    }
  }

  const loadWeeklyData = async () => {
    if (!user) return
    try {
      const now = new Date()
      const weekAgo = new Date(now)
      weekAgo.setDate(weekAgo.getDate() - 7)
      const weekAgoStr = weekAgo.toISOString().split("T")[0]

      const result = await pb.collection("symptoms_logs").getList(1, 7, {
        filter: `user_id = "${user.id}" && data >= "${weekAgoStr}"`,
        sort: "data",
      })

      if (result.items.length > 0) {
        const weekly: Record<string, number[]> = {
          nausea: [], constipacao: [], reflux: [], fadiga: [], fome: [],
        }
        const hydration: number[] = []

        result.items.forEach((item: any) => {
          weekly.nausea.push(item.nausea || 0)
          weekly.constipacao.push(item.constipacao || 0)
          weekly.reflux.push(item.reflux || 0)
          weekly.fadiga.push(item.fadiga || 0)
          weekly.fome.push(item.fome || 0)
          hydration.push(item.hidratacao || 0)
        })

        setWeeklyData(weekly)
        setWeeklyHydration(hydration)
      }
    } catch (err) {
      console.error("Erro ao carregar dados semanais:", err)
    }
  }

  const updateSlider = (key: string, value: number) => {
    setSliders((prev) => ({ ...prev, [key]: value }))
  }

  const handleWaterClick = (idx: number) => {
    const wasFilled = idx < waterCups
    if (wasFilled && idx === waterCups - 1) {
      setWaterCups(idx)
    } else {
      setWaterCups(idx + 1)
    }
  }

  const saveSymptoms = async () => {
    if (!user) return
    setSaving(true)

    const data = {
      user_id: user.id,
      data: new Date().toISOString(),
      nausea: sliders.nausea,
      constipacao: sliders.constipacao,
      reflux: sliders.reflux,
      fadiga: sliders.fadiga,
      fome: sliders.fome,
      hidratacao: waterCups,
      notas: notes,
    }

    try {
      if (todayRecordId) {
        // Update existing record
        await pb.collection("symptoms_logs").update(todayRecordId, data)
      } else {
        // Create new record
        const record = await pb.collection("symptoms_logs").create(data)
        setTodayRecordId(record.id)
      }
      setSavedToday(true)
      // Reload weekly data
      loadWeeklyData()
    } catch (err: any) {
      console.error("Erro ao salvar sintomas:", err)
      alert("Erro ao salvar: " + (err.message || "Tente novamente"))
    } finally {
      setSaving(false)
    }
  }

  const today = new Date()
  const dateStr = today.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })

  // Pad weekly data for display (at least 7 entries)
  const padWeekly = (arr: number[]) => {
    while (arr.length < 7) arr.unshift(0)
    return arr.slice(-7)
  }

  if (loading) {
    return (
      <AppShell>
        <div className="app-header"><Logo /></div>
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
        <Logo />
        {savedToday && <span className="pill pill-success">✓ Registrado hoje</span>}
      </div>

      <div className="page-title">
        <h1>Rastreador de sintomas</h1>
        <p className="text-sm text-[var(--muted)]">Registro diário — {dateStr}</p>
      </div>

      {/* Tabs */}
      <div className="tabs mb-4">
        <button className={cn("tab", tab === "daily" && "active")} onClick={() => setTab("daily")}>
          Diário
        </button>
        <button className={cn("tab", tab === "weekly" && "active")} onClick={() => setTab("weekly")}>
          Semanal
        </button>
      </div>

      {/* Daily View */}
      {tab === "daily" && (
        <div>
          {/* Hydration */}
          <div className="hydration-counter slide-up">
            <div className="big" style={{ color: "var(--hydration)" }}>{waterCups}</div>
            <div className="sub">de 8 copos de água hoje</div>
            <div className="water-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className={cn("water-cup", i < waterCups && "filled")}
                  onClick={() => handleWaterClick(i)}
                />
              ))}
            </div>
          </div>

          <h3 className="mb-3 font-semibold">Como você está se sentindo hoje?</h3>

          {symptoms.map((s) => {
            const val = sliders[s.key]
            const levelClasses = ["level-none", "level-low", "level-mid", "level-high"]
            return (
              <div key={s.key} className="symptom-slider-group">
                <div className="symptom-header">
                  <span className="symptom-name">{s.name}</span>
                  <span className={cn("symptom-level", levelClasses[val])}>{s.labels[val]}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={3}
                  value={val}
                  onChange={(e) => updateSlider(s.key, parseInt(e.target.value))}
                />
                <div className="slider-labels">
                  {s.labels.map((l, i) => (
                    <span key={i}>{l}</span>
                  ))}
                </div>
              </div>
            )
          })}

          <div className="mt-4 mb-4">
            <button className="btn btn-primary btn-full" onClick={saveSymptoms} disabled={saving}>
              {saving ? "Salvando..." : savedToday ? "Atualizar registro" : "Salvar registro de hoje"}
            </button>
          </div>

          <div className="input-group">
            <label>Anotações</label>
            <textarea
              className="input"
              rows={2}
              placeholder="Como foi seu dia? Algo que mereça registro..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="tip-card mt-4">
            <span className="tip-icon">💡</span>
            <div className="tip-text">
              <strong>Padrão identificado:</strong> Sua fadiga tem sido mais frequente no período da tarde. Tente incluir uma fonte de proteína no lanche das 15h para manter a energia.
            </div>
          </div>
        </div>
      )}

      {/* Weekly View */}
      {tab === "weekly" && (
        <div>
          <div className="weekly-overview">
            <div className="week-header">Resumo da semana</div>

            {Object.keys(weeklyData).length > 0 ? (
              Object.entries(weeklyData).map(([key, values]) => {
                const symptom = symptoms.find((s) => s.key === key)
                const paddedValues = padWeekly([...values])
                return (
                  <div key={key} className="symptom-week-row">
                    <span className="s-name">{symptom?.name || key}</span>
                    <div className="s-days">
                      {paddedValues.map((v, i) => (
                        <div key={i} className={cn("day-dot", levelClass(v))} />
                      ))}
                    </div>
                    <span className="s-trend">{trendIcon(paddedValues)}</span>
                  </div>
                )
              })
            ) : (
              <div className="text-sm text-[var(--muted)] text-center py-4">
                Nenhum dado semanal ainda. Registre seus sintomas diários para acompanhar.
              </div>
            )}
          </div>

          <div className="card mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold">Hidratação semanal</span>
              <span className="font-bold" style={{ color: "var(--hydration)" }}>
                {weeklyHydration.length > 0
                  ? `${weeklyHydration.reduce((a, b) => a + b, 0)} copos`
                  : "—"}
              </span>
            </div>
            <div className="chart-bars" style={{ height: 60 }}>
              {padWeekly([...weeklyHydration]).map((h, i) => {
                const maxH = 8
                const pct = Math.min((h / maxH) * 100, 100)
                return (
                  <div key={i} className={cn("bar", i === 6 && "bar-current")} style={{ height: `${pct}%` }}>
                    <span className="bar-label">{weekDays[i]}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      <BottomNavSpacer />
    </AppShell>
  )
}
