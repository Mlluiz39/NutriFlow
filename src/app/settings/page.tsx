"use client"

import { useState, useEffect } from "react"
import { AppShell } from "@/components/layout/app-shell"
import { Logo } from "@/components/layout/app-header"
import { BottomNavSpacer } from "@/components/layout/bottom-nav"
import { useTheme } from "@/components/theme-provider"
import { cn } from "@/lib/utils"
import pb from "@/lib/pocketbase"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"

const settings = [
  {
    section: "Preferências",
    items: [
      {
        icon: "🌙", title: "Modo escuro", sub: "Tema escuro para todo o app",
        type: "toggle" as const, id: "dark-mode",
      },
      {
        icon: "🔔", title: "Notificações", sub: "Lembretes de refeições e hidratação",
        type: "toggle" as const, id: "notifications", defaultOn: true,
      },
      {
        icon: "📊", title: "Metas personalizadas", sub: "Calorias, proteína e água",
        type: "action" as const, action: "Ajustar →",
      },
      {
        icon: "🌐", title: "Idioma", sub: "Português (Brasil)",
        type: "action" as const, action: "Alterar →",
      },
    ],
  },
  {
    section: "Meus dados",
    items: [
      {
        icon: "📏", title: "Dados corporais", sub: "Peso, altura, metas",
        type: "action" as const, action: "Editar →",
      },
      {
        icon: "💊", title: "Medicação", sub: "",
        type: "action" as const, action: "Editar →", id: "medication",
      },
      {
        icon: "📥", title: "Exportar dados", sub: "CSV, PDF, compartilhar com nutricionista",
        type: "action" as const, action: "Exportar →",
      },
    ],
  },
  {
    section: "Plano",
    items: [
      {
        icon: "⭐", title: "NutriFlow Premium", sub: "IA ilimitada · Relatórios · Dashboards completos",
        type: "badge" as const, badge: "Ativo",
      },
      {
        icon: "📋", title: "Histórico", sub: "Acesso a todos os dados desde o início",
        type: "info" as const,
      },
    ],
  },
]

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme()
  const { user, logout } = useAuth()
  const router = useRouter()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }
    loadProfile()
  }, [user])

  const loadProfile = async () => {
    if (!user) return
    try {
      const profiles = await pb.collection("profiles").getList(1, 1, {
        filter: `user_id = "${user.id}"`,
      })
      if (profiles.items.length > 0) {
        setProfile(profiles.items[0])
      }
    } catch (err) {
      console.error("Erro ao carregar perfil:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  const handleDeleteAccount = async () => {
    if (!user) return
    if (!confirm("Tem certeza que deseja excluir sua conta? Esta ação é irreversível.")) return

    try {
      // Delete profile first
      if (profile) {
        await pb.collection("profiles").delete(profile.id)
      }
      // Delete user
      await pb.collection("users").delete(user.id)
      logout()
      router.push("/login")
    } catch (err: any) {
      console.error("Erro ao excluir conta:", err)
      alert("Erro ao excluir conta: " + (err.message || "Tente novamente"))
    }
  }

  const userName = user?.name || user?.email?.split("@")[0] || "Usuário"
  const userEmail = user?.email || ""
  const userInitial = userName.charAt(0).toUpperCase()

  // Dynamic medication sub text
  const medicationSub = profile
    ? `${profile.medicamento || "—"} · ${profile.dosagem || "—"}`
    : "Carregando..."

  // Update settings dynamically
  const dynamicSettings = settings.map((section) => ({
    ...section,
    items: section.items.map((item) => {
      if ('id' in item && item.id === "medication") {
        return { ...item, sub: medicationSub }
      }
      return item
    }),
  }))

  return (
    <AppShell>
      <div className="app-header">
        <Logo />
        <span className="plan-badge plan-premium">⭐ Premium</span>
      </div>

      <div className="page-title">
        <h1>Ajustes</h1>
      </div>

      {/* Profile */}
      <div className="profile-card">
        <div className="avatar-large">{userInitial}</div>
        <div className="info">
          <div className="name">{userName}</div>
          <div className="email">{userEmail}</div>
        </div>
        <button className="btn btn-sm btn-outline ml-auto" onClick={handleLogout}>
          Sair
        </button>
      </div>

      {/* Settings sections */}
      {dynamicSettings.map((section) => (
        <div key={section.section} className="settings-section">
          <div className="section-title">{section.section}</div>
          <div className="card">
            {section.items.map((item, i) => (
              <div key={i} className="setting-item">
                <div className="left">
                  <div className="icon" style={{ background: "var(--accent-bg)" }}>{item.icon}</div>
                  <div className="info">
                    <div className="title">{item.title}</div>
                    <div className="sub">{item.sub}</div>
                  </div>
                </div>
                {item.type === "toggle" && (
                  <div
                    className={cn(
                      "toggle",
                      (item.id === "dark-mode" && theme === "dark") ||
                      (item.id === "notifications" && item.defaultOn)
                        ? "on" : ""
                    )}
                    onClick={item.id === "dark-mode" ? toggleTheme : undefined}
                  >
                    <div className="knob" />
                  </div>
                )}
                {item.type === "action" && (
                  <button className="btn btn-sm btn-ghost">{item.action}</button>
                )}
                {item.type === "badge" && (
                  <span className="plan-badge plan-premium">{item.badge}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Compliance */}
      <div className="settings-section">
        <div className="section-title">Saúde & Compliance</div>
        <div className="disclaimer-box">
          <h4>⚠️ Avisos importantes</h4>
          <ul>
            <li>NutriFlow não substitui acompanhamento médico</li>
            <li>Não ajustamos doses de medicamentos</li>
            <li>Não prescrevemos tratamentos</li>
            <li>Conteúdo exclusivamente educativo</li>
            <li>Consulte sempre seu médico antes de mudar sua dieta</li>
          </ul>
          <div className="divider" />
          <p className="text-xs text-[var(--muted)]">LGPD — Seus dados são criptografados e não compartilhados com terceiros.</p>
          <button className="btn btn-sm btn-ghost mt-2">Política de privacidade →</button>
          <button className="btn btn-sm btn-ghost">Termos de uso →</button>
        </div>
      </div>

      {/* Danger zone */}
      <div className="danger-zone mb-4">
        <div className="title">Zona de perigo</div>
        <p className="text-sm text-[var(--muted)] mb-3">Estas ações são irreversíveis.</p>
        <button
          className="btn btn-outline btn-full"
          style={{ borderColor: "var(--danger)", color: "var(--danger)" }}
          onClick={handleDeleteAccount}
        >
          Excluir conta
        </button>
      </div>

      <BottomNavSpacer />
    </AppShell>
  )
}
