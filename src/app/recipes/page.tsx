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

const categoryMap: Record<string, string> = {
  breakfast: "Café",
  lunch: "Almoço",
  dinner: "Jantar",
  snack: "Lanche",
}

const filters = [
  { label: "Todas", value: "all" },
  { label: "Café", value: "breakfast" },
  { label: "Almoço", value: "lunch" },
  { label: "Jantar", value: "dinner" },
  { label: "Lanches", value: "snack" },
]

interface Recipe {
  emoji: string
  titulo: string
  descricao: string
  categoria: string
  tempo_preparo: string
  calorias: number
  proteinas: number
  ingredientes: { item: string; quantidade: string }[]
  modo_preparo: string[]
}

export default function RecipesPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [activeFilter, setActiveFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [openRecipe, setOpenRecipe] = useState<number | null>(null)
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push("/login")
      return
    }
    loadRecipes()
  }, [user])

  const loadRecipes = async () => {
    if (!user) return
    setLoading(true)
    try {
      const result = await pb.collection("recipes").getList(1, 50, {
        sort: "-created",
      })
      if (result.items.length > 0) {
        const loaded: Recipe[] = result.items.map((item: any) => {
          let ingredientes: { item: string; quantidade: string }[] = []
          let modo_preparo: string[] = []
          try {
            const raw = typeof item.ingredientes === "string" ? JSON.parse(item.ingredientes) : item.ingredientes
            if (Array.isArray(raw)) {
              ingredientes = raw.map((x: any) =>
                typeof x === "string" ? { item: x, quantidade: "" } : x
              )
            }
          } catch (e) {}
          try {
            const rawPreparo = typeof item.preparo === "string"
              ? (item.preparo.startsWith("[") ? JSON.parse(item.preparo) : item.preparo.split("\n").filter(Boolean))
              : (Array.isArray(item.preparo) ? item.preparo : [])
            modo_preparo = rawPreparo
          } catch (e) {}
          return {
            emoji: item.emoji || "🍽️",
            titulo: item.titulo || "",
            descricao: item.descricao || "",
            categoria: item.categoria || "lunch",
            tempo_preparo: item.tempo_preparo || "15 min",
            calorias: item.calorias || 0,
            proteinas: item.proteinas || 0,
            ingredientes,
            modo_preparo,
          }
        })
        setRecipes(loaded)
      }
    } catch (err: any) {
      // If collection is locked (403) or doesn't have list access, just show empty
      console.warn("Não foi possível carregar receitas do banco:", err?.message || err)
    } finally {
      setLoading(false)
    }
  }

  const generateRecipes = async () => {
    if (!user) return
    setGenerating(true)
    try {
      let profile = null
      try {
        const profiles = await pb.collection("profiles").getList(1, 1, {
          filter: `user_id = "${user.id}"`,
        })
        if (profiles.items.length > 0) profile = profiles.items[0]
      } catch (e) {}

      const res = await fetch("/api/generate-recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile }),
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error || "Erro na API de receitas")
      }

      const data = await res.json()

      if (data.receitas && Array.isArray(data.receitas)) {
        // Show recipes immediately in the UI
        setRecipes(data.receitas)

        // Try to save to PB in the background (won't block UI)
        for (const r of data.receitas) {
          try {
            await pb.collection("recipes").create({
              emoji: r.emoji || "🍽️",
              titulo: r.titulo,
              descricao: r.descricao || "",
              categoria: r.categoria || "",
              tempo_preparo: r.tempo_preparo || "",
              calorias: r.calorias || 0,
              proteinas: r.proteinas || 0,
              ingredientes: JSON.stringify(r.ingredientes),
              preparo: JSON.stringify(r.modo_preparo),
            })
          } catch (saveErr) {
            console.warn("Receita não salva no banco (ignorando):", r.titulo)
          }
        }
      }
    } catch (err: any) {
      console.error("Erro ao gerar receitas:", err)
      alert("Erro ao gerar receitas: " + err.message)
    } finally {
      setGenerating(false)
    }
  }

  const filtered = recipes.filter((r) => {
    const matchesFilter = activeFilter === "all" || r.categoria === activeFilter
    const matchesSearch = !searchQuery || r.titulo.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesFilter && matchesSearch
  })

  if (loading) {
    return (
      <AppShell>
        <div className="app-header"><Logo /></div>
        <div className="flex items-center justify-center py-20">
          <div className="text-[var(--muted)] text-sm">Carregando receitas...</div>
        </div>
        <BottomNavSpacer />
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="app-header">
        <Logo />
        <Link href="/meal-plans" className="btn btn-sm btn-ghost">Cardápio</Link>
      </div>

      <div className="page-title">
        <h1>Receitas inteligentes</h1>
        <p>Pequenas porções · Preparo rápido · Alta proteína</p>
      </div>

      {/* Search */}
      <div className="search-bar">
        <input
          type="text"
          className="input flex-1"
          placeholder="Buscar receitas..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Filters */}
      <div className="filter-chips">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setActiveFilter(f.value)}
            className={cn("filter-chip", activeFilter === f.value && "active")}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Generate button */}
      <div className="mb-4">
        <button
          className="btn btn-primary btn-full flex justify-center items-center gap-2"
          onClick={generateRecipes}
          disabled={generating}
        >
          {generating ? (
            <>
              <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full"></span>
              Criando receitas com IA...
            </>
          ) : "✨ Gerar novas receitas com IA"}
        </button>
      </div>

      {/* Empty state */}
      {recipes.length === 0 && !generating && (
        <div className="flex flex-col items-center justify-center py-10 text-center gap-3">
          <div className="text-4xl">📖</div>
          <h2 className="text-lg font-bold">Nenhuma receita ainda</h2>
          <p className="text-[var(--muted)] text-sm max-w-[260px]">
            Clique no botão acima para gerar receitas personalizadas com IA!
          </p>
        </div>
      )}

      {/* Recipe grid */}
      <div className="recipe-grid">
        {filtered.map((recipe, i) => {
          const isOpen = openRecipe === i
          return (
            <div key={i} className="recipe-card">
              <div className="recipe-img">{recipe.emoji}</div>
              <div className="recipe-body">
                <div className="recipe-title">{recipe.titulo}</div>
                <div className="recipe-desc">{recipe.descricao}</div>
                <div className="recipe-tags">
                  <span className="pill pill-accent">{categoryMap[recipe.categoria] || recipe.categoria}</span>
                  <span className="pill pill-protein">{recipe.proteinas}g prot</span>
                </div>
                <div className="recipe-stats">
                  <span>⏱ {recipe.tempo_preparo}</span>
                  <span>🔥 {recipe.calorias} kcal</span>
                </div>
                <button
                  className="btn btn-sm btn-ghost mt-2"
                  onClick={() => setOpenRecipe(isOpen ? null : i)}
                >
                  {isOpen ? "Fechar ▲" : "Ver receita ▼"}
                </button>

                {isOpen && (
                  <div className="recipe-detail open">
                    <div className="divider" />
                    <h4 className="mb-2 font-semibold text-sm">Ingredientes</h4>
                    <ul className="ingredient-list mb-4">
                      {recipe.ingredientes.map((ing, j) => (
                        <li key={j}>
                          <span>{ing.item}</span>
                          <span className="qty">{ing.quantidade}</span>
                        </li>
                      ))}
                    </ul>
                    <h4 className="mb-2 font-semibold text-sm">Modo de preparo</h4>
                    <ol className="step-list mb-3">
                      {recipe.modo_preparo.map((step, j) => (
                        <li key={j}>{step}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <BottomNavSpacer />
    </AppShell>
  )
}
