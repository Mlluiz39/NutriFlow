import { NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

export async function POST(req: Request) {
  try {
    const { profile } = await req.json()

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured in .env.local" },
        { status: 500 }
      )
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-lite-latest",
      generationConfig: {
        responseMimeType: "application/json",
      },
    })

    const prompt = `
Você é um chef e nutricionista especialista em pacientes que utilizam medicamentos GLP-1 (como ${profile?.medicamento || 'medicamentos para emagrecimento'}).

Crie EXATAMENTE 6 receitas variadas e saborosas que sigam estas regras:
1. Alta proteína e fácil digestão (pacientes GLP-1 têm saciedade precoce).
2. Ingredientes BARATOS e fáceis de encontrar no Brasil (ovos, frango, carne moída, arroz, feijão, aveia, banana, batata-doce, iogurte natural, leite, queijo branco, legumes comuns).
3. Preparo rápido (idealmente menos de 20 minutos).
4. Variedade: inclua receitas para café da manhã, almoço, jantar e lanches.

Responda EXATAMENTE neste formato JSON:
{
  "receitas": [
    {
      "emoji": "🍳",
      "titulo": "Omelete de Queijo com Tomate",
      "descricao": "Omelete nutritiva e rápida, perfeita para café da manhã ou lanche.",
      "categoria": "breakfast",
      "tempo_preparo": "10 min",
      "calorias": 280,
      "proteinas": 22,
      "ingredientes": [
        { "item": "Ovos", "quantidade": "2 unidades" },
        { "item": "Queijo branco", "quantidade": "1 fatia" },
        { "item": "Tomate", "quantidade": "1/2 unidade" }
      ],
      "modo_preparo": [
        "Bata os ovos com sal e pimenta.",
        "Despeje na frigideira antiaderente.",
        "Adicione o queijo e tomate. Dobre e sirva."
      ]
    }
  ]
}

IMPORTANTE: O array "receitas" DEVE ter exatamente 6 receitas variadas. Inclua pelo menos 1 de cada: café, almoço, jantar e lanche.
`

    const result = await model.generateContent(prompt)
    const responseText = result.response.text()

    let jsonRecipes
    try {
      jsonRecipes = JSON.parse(responseText)
    } catch (e) {
      console.error("Falha ao fazer parse do JSON de receitas:", responseText)
      return NextResponse.json({ error: "A IA retornou um formato inválido." }, { status: 500 })
    }

    return NextResponse.json(jsonRecipes)

  } catch (error: any) {
    console.error("Erro na rota de receitas IA:", error)
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 })
  }
}
