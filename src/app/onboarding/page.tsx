"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AppShell } from "@/components/layout/app-shell"
import { Logo } from "@/components/layout/app-header"
import { cn } from "@/lib/utils"
import pb from "@/lib/pocketbase"
import { useAuth } from "@/contexts/AuthContext"

const medications = [
  { value: "mounjaro", name: "Mounjaro", sub: "Tirzepatida" },
  { value: "ozempic", name: "Ozempic", sub: "Semaglutida" },
  { value: "wegovy", name: "Wegovy", sub: "Semaglutida" },
  { value: "saxenda", name: "Saxenda", sub: "Liraglutida" },
]

const symptomsList = [
  "Náusea", "Constipação", "Refluxo", "Fadiga",
  "Fome excessiva", "Vômito", "Dor de cabeça", "Tontura",
]

const doses = ["0,25 mg", "0,5 mg", "1,0 mg", "1,7 mg", "2,4 mg", "5 mg", "7,5 mg", "10 mg", "15 mg"]

export default function OnboardingPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [step, setStep] = useState(0)
  const [medSelected, setMedSelected] = useState("")
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const [form, setForm] = useState({
    weight: "", goalWeight: "", height: "", age: "", sex: "",
    dose: "", treatmentTime: "", mealsPerDay: "3", waterIntake: "1-1.5", protein: "unsure", observations: "",
  })

  const totalSteps = 4

  const update = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }))

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    )
  }

  const nextStep = () => {
    if (step === 0) {
      const { weight, goalWeight, height, age, sex } = form
      if (!weight || !goalWeight || !height || !age || !sex) return
    }
    if (step === 1 && !medSelected) return
    if (step < totalSteps - 1) setStep((s) => s + 1)
  }

  const prevStep = () => {
    if (step > 0) setStep((s) => s - 1)
  }

  const finish = async () => {
    if (!user) {
      router.push("/login")
      return
    }

    setSaving(true)
    setError("")

    try {
      // Save profile to PocketBase
      await pb.collection("profiles").create({
        user_id: user.id,
        peso_atual: parseFloat(form.weight),
        peso_meta: parseFloat(form.goalWeight),
        altura: parseFloat(form.height),
        idade: parseInt(form.age),
        sexo: form.sex,
        medicamento: medSelected,
        dosagem: form.dose,
        tempo_tratamento: form.treatmentTime,
        atividade_fisica: "Moderado",
        refeicoes_dia: parseInt(form.mealsPerDay),
        ingestao_agua: form.waterIntake,
        proteina_suficiente: form.protein,
        sintomas_iniciais: JSON.stringify(selectedSymptoms),
        observacoes: form.observations,
      })

      // Save initial symptoms log
      if (selectedSymptoms.length > 0) {
        await pb.collection("symptoms_logs").create({
          user_id: user.id,
          data: new Date().toISOString(),
          nausea: selectedSymptoms.includes("Náusea") ? 2 : 0,
          reflux: selectedSymptoms.includes("Refluxo") ? 2 : 0,
          fadiga: selectedSymptoms.includes("Fadiga") ? 2 : 0,
          constipacao: selectedSymptoms.includes("Constipação") ? 2 : 0,
          fome: selectedSymptoms.includes("Fome excessiva") ? 2 : 0,
          hidratacao: 0,
          notas: `Sintomas iniciais do onboarding: ${selectedSymptoms.join(", ")}`,
        })
      }

      router.push("/dashboard")
    } catch (err: any) {
      console.error("Erro ao salvar perfil:", err)
      let errorMsg = "Erro ao salvar. Tente novamente."
      if (err.data && err.data.data) {
        const msgs = Object.entries(err.data.data)
          .map(([field, error]: [string, any]) => `${field}: ${error.message}`)
          .join(" | ")
        if (msgs) errorMsg = msgs
      } else if (err.message) {
        errorMsg = err.message
      }
      setError(errorMsg)
      setSaving(false)
    }
  }

  const sexLabel = form.sex === "F" ? "Feminino" : form.sex === "M" ? "Masculino" : "—"
  const medName = medications.find((m) => m.value === medSelected)?.name || "—"
  const doseLabel = form.dose || "—"
  const ttMap: Record<string, string> = {
    "just-started": "Acabei de começar", "1-3": "1-3 meses", "3-6": "3-6 meses",
    "6-12": "6-12 meses", "12+": "Mais de 1 ano",
  }
  const proteinMap: Record<string, string> = { yes: "Sim", no: "Não", unsure: "Não sei" }

  return (
    <AppShell hideNav>
      <div className="app-shell">
        <div className="app-header">
          <Logo />
          <span className="text-xs text-[var(--muted)]">
            Passo <span>{step + 1}</span>/{totalSteps}
          </span>
        </div>

        <div className="flex gap-1.5 mb-6">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "flex-1 h-1 rounded-full transition-colors",
                i < step && "bg-[var(--success)]",
                i === step && "bg-[var(--accent)]",
                i > step && "bg-[var(--border)]"
              )}
            />
          ))}
        </div>

        {error && (
          <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-4 text-sm text-center">
            {error}
          </div>
        )}

        {/* Step 1: Dados Pessoais */}
        {step === 0 && (
          <div className="animate-[slideUp_0.3s_ease-out]">
            <div className="mb-5">
              <h2 className="text-2xl font-bold mb-1">Vamos começar!</h2>
              <p className="text-sm text-[var(--muted)]">
                Queremos conhecer você para personalizar sua experiência
              </p>
            </div>

            <div className="disclaimer mb-5">
              <strong>⚠️ Aviso importante</strong>
              O NutriFlow é uma ferramenta de apoio nutricional. Não substitui acompanhamento médico.
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="input-group">
                <label>Peso atual (kg)</label>
                <input type="number" className="input" placeholder="82" min={30} max={300} step={0.1}
                  value={form.weight} onChange={(e) => update("weight", e.target.value)} />
              </div>
              <div className="input-group">
                <label>Peso meta (kg)</label>
                <input type="number" className="input" placeholder="68" min={30} max={300} step={0.1}
                  value={form.goalWeight} onChange={(e) => update("goalWeight", e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="input-group">
                <label>Altura (cm)</label>
                <input type="number" className="input" placeholder="170" min={100} max={250}
                  value={form.height} onChange={(e) => update("height", e.target.value)} />
              </div>
              <div className="input-group">
                <label>Idade</label>
                <input type="number" className="input" placeholder="35" min={18} max={120}
                  value={form.age} onChange={(e) => update("age", e.target.value)} />
              </div>
            </div>

            <div className="input-group">
              <label>Sexo biológico</label>
              <select className="input" value={form.sex} onChange={(e) => update("sex", e.target.value)}>
                <option value="">Selecione</option>
                <option value="F">Feminino</option>
                <option value="M">Masculino</option>
              </select>
            </div>
          </div>
        )}

        {/* Step 2: Medicação */}
        {step === 1 && (
          <div className="animate-[slideUp_0.3s_ease-out]">
            <div className="mb-5">
              <h2 className="text-2xl font-bold mb-1">Medicação GLP-1</h2>
              <p className="text-sm text-[var(--muted)]">Qual medicamento você está usando?</p>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-4">
              {medications.map((med) => (
                <button
                  key={med.value}
                  type="button"
                  onClick={() => setMedSelected(med.value)}
                  className={cn(
                    "p-3.5 border-2 rounded-[var(--radius-sm)] text-center transition-all bg-[var(--surface)] cursor-pointer",
                    medSelected === med.value
                      ? "border-[var(--accent)] bg-[var(--accent-bg)]"
                      : "border-[var(--border)] hover:border-[var(--accent)]"
                  )}
                >
                  <div className="font-bold text-sm">{med.name}</div>
                  <div className="text-xs text-[var(--muted)] mt-0.5">{med.sub}</div>
                </button>
              ))}
            </div>

            <div className="input-group mb-3">
              <label>Dose semanal</label>
              <select className="input" value={form.dose} onChange={(e) => update("dose", e.target.value)}>
                <option value="">Selecione a dose</option>
                {doses.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label>Há quanto tempo está em tratamento?</label>
              <select className="input" value={form.treatmentTime}
                onChange={(e) => update("treatmentTime", e.target.value)}>
                <option value="">Selecione</option>
                <option value="just-started">Acabei de começar</option>
                <option value="1-3">1-3 meses</option>
                <option value="3-6">3-6 meses</option>
                <option value="6-12">6-12 meses</option>
                <option value="12+">Mais de 1 ano</option>
              </select>
            </div>
          </div>
        )}

        {/* Step 3: Sintomas e Hábitos */}
        {step === 2 && (
          <div className="animate-[slideUp_0.3s_ease-out]">
            <div className="mb-5">
              <h2 className="text-2xl font-bold mb-1">Sintomas & Hábitos</h2>
              <p className="text-sm text-[var(--muted)]">Quais sintomas você tem sentido?</p>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-4">
              {symptomsList.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSymptom(s)}
                  className={cn(
                    "flex items-center gap-2 p-3 bg-[var(--surface)] border-2 rounded-[var(--radius-sm)] text-sm font-medium transition-all cursor-pointer",
                    selectedSymptoms.includes(s)
                      ? "border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-dim)]"
                      : "border-[var(--border)] hover:border-[var(--accent)]"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="font-semibold mb-2 text-sm">Hábitos alimentares</div>
            <div className="card mb-4">
              <div className="flex items-center justify-between py-3 border-b border-[var(--border)]">
                <span className="text-sm font-medium">Refeições por dia</span>
                <select className="input !w-auto !py-1.5 !px-8 !text-sm"
                  value={form.mealsPerDay} onChange={(e) => update("mealsPerDay", e.target.value)}>
                  {[2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-[var(--border)]">
                <span className="text-sm font-medium">Ingestão de água (L/dia)</span>
                <select className="input !w-auto !py-1.5 !px-8 !text-sm"
                  value={form.waterIntake} onChange={(e) => update("waterIntake", e.target.value)}>
                  {["<1", "1-1.5", "1.5-2", "2-3", ">3"].map((v) => (
                    <option key={v} value={v}>{v}L</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-sm font-medium">Consome proteína suficiente?</span>
                <div className="flex gap-2">
                  {(["yes", "no", "unsure"] as const).map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => update("protein", val)}
                      className={cn(
                        "px-3 py-1 text-xs font-medium rounded-[var(--radius-sm)] border transition-all cursor-pointer",
                        form.protein === val
                          ? "border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-dim)]"
                          : "border-[var(--border)] bg-transparent text-[var(--muted)]"
                      )}
                    >
                      {val === "yes" ? "Sim" : val === "no" ? "Não" : "Não sei"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="input-group">
              <label>Observações adicionais</label>
              <textarea className="input" rows={3} placeholder="Alguma informação relevante..."
                value={form.observations} onChange={(e) => update("observations", e.target.value)} />
            </div>
          </div>
        )}

        {/* Step 4: Resumo */}
        {step === 3 && (
          <div className="animate-[slideUp_0.3s_ease-out]">
            <div className="mb-5">
              <h2 className="text-2xl font-bold mb-1">Revisão final</h2>
              <p className="text-sm text-[var(--muted)]">Confirme seus dados antes de começar</p>
            </div>

            <div className="bg-[var(--accent-bg)] rounded-[var(--radius-md)] p-4">
              <div className="flex justify-between py-1.5 text-sm">
                <span>Peso atual</span>
                <span className="font-semibold">{form.weight || "—"} kg</span>
              </div>
              <div className="flex justify-between py-1.5 text-sm">
                <span>Peso meta</span>
                <span className="font-semibold">{form.goalWeight || "—"} kg</span>
              </div>
              <div className="flex justify-between py-1.5 text-sm">
                <span>Altura</span>
                <span className="font-semibold">{form.height || "—"} cm</span>
              </div>
              <div className="flex justify-between py-1.5 text-sm">
                <span>Idade</span>
                <span className="font-semibold">{form.age || "—"} anos</span>
              </div>
              <div className="flex justify-between py-1.5 text-sm">
                <span>Sexo</span>
                <span className="font-semibold">{sexLabel}</span>
              </div>
              <div className="border-t border-[var(--accent)]/30 my-2" />
              <div className="flex justify-between py-1.5 text-sm">
                <span>Medicamento</span>
                <span className="font-semibold">{medName}</span>
              </div>
              <div className="flex justify-between py-1.5 text-sm">
                <span>Dose</span>
                <span className="font-semibold">{doseLabel}</span>
              </div>
              <div className="flex justify-between py-1.5 text-sm">
                <span>Tempo de tratamento</span>
                <span className="font-semibold">{ttMap[form.treatmentTime] || "—"}</span>
              </div>
              <div className="border-t border-[var(--accent)]/30 my-2" />
              <div className="flex justify-between py-1.5 text-sm">
                <span>Sintomas</span>
                <span className="font-semibold">{selectedSymptoms.length ? selectedSymptoms.join(", ") : "Nenhum"}</span>
              </div>
              <div className="flex justify-between py-1.5 text-sm">
                <span>Proteína suficiente?</span>
                <span className="font-semibold">{proteinMap[form.protein] || "—"}</span>
              </div>
            </div>

            <div className="disclaimer mt-4">
              <strong>🔬 Aviso importante</strong>
              O NutriFlow não substitui seu médico. Não ajustamos doses nem prescrevemos medicamentos.
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-2 mt-6">
          {step > 0 && (
            <button type="button" className="btn btn-outline flex-1" onClick={prevStep}>
              Voltar
            </button>
          )}
          {step < totalSteps - 1 ? (
            <button type="button" className="btn btn-primary flex-1" onClick={nextStep}>
              Continuar
            </button>
          ) : (
            <button type="button" className="btn btn-primary flex-1" onClick={finish} disabled={saving}>
              {saving ? "Salvando..." : "Finalizar cadastro"}
            </button>
          )}
        </div>
      </div>
    </AppShell>
  )
}
