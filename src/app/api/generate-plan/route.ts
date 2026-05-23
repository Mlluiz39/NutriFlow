import { NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

export async function POST(req: Request) {
  try {
    const { profile, symptoms } = await req.json()

    if (!profile) {
      return NextResponse.json({ error: "Profile data is required" }, { status: 400 })
    }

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
Você é um nutricionista especialista em pacientes utilizando medicamentos agonistas de GLP-1 (como ${profile.medicamento || 'sem medicação especificada'}).
O paciente tem os seguintes dados:
- Peso atual: ${profile.peso_atual} kg
- Meta de peso: ${profile.peso_meta} kg
- Medicamento: ${profile.medicamento} (${profile.dosagem})
- Sintomas relatados ultimamente: ${symptoms || 'nenhum sintoma grave reportado'}

Regras nutricionais cruciais para este paciente:
1. Priorizar proteínas de alto valor biológico para evitar perda de massa magra.
2. Refeições pequenas e de fácil digestão (por causa da saciedade precoce e atraso no esvaziamento gástrico causado pelo GLP-1).
3. Evitar excesso de gorduras e açúcares que causam náusea e refluxo.
4. Incluir fontes de fibras leves para combater constipação.
5. EXTREMAMENTE IMPORTANTE: Utilize ingredientes baratos, acessíveis e fáceis de encontrar em supermercados comuns no Brasil (ex: ovos, frango, carne moída, arroz, feijão, aveia, banana, batata). Evite opções caras ou "gourmet" (como salmão, amêndoas, chia, quinoa, mirtilos).

Gere um cardápio diário contendo EXATAMENTE 5 refeições na seguinte ordem:
1. Café da Manhã
2. Lanche da Manhã
3. Almoço
4. Lanche da Tarde
5. Jantar

Responda EXATAMENTE no seguinte formato JSON (e nada mais):
{
  "calorias_totais": 1500,
  "proteinas_totais": 110,
  "refeicoes": [
    {
      "tipo": "Café da Manhã",
      "titulo": "Ovos Mexidos com Pão Integral",
      "ingredientes": ["2 ovos", "1 fatia de pão integral", "1 fatia de queijo branco"],
      "macros": { "kcal": 300, "prot": 20, "carb": 15, "gor": 12 }
    },
    {
      "tipo": "Lanche da Manhã",
      "titulo": "Banana com Aveia",
      "ingredientes": ["1 banana", "2 colheres de aveia"],
      "macros": { "kcal": 180, "prot": 5, "carb": 30, "gor": 3 }
    },
    {
      "tipo": "Almoço",
      "titulo": "Frango com Arroz e Feijão",
      "ingredientes": ["150g frango grelhado", "3 colheres arroz", "2 colheres feijão"],
      "macros": { "kcal": 450, "prot": 35, "carb": 40, "gor": 10 }
    },
    {
      "tipo": "Lanche da Tarde",
      "titulo": "Iogurte Natural",
      "ingredientes": ["1 pote iogurte natural", "1 colher mel"],
      "macros": { "kcal": 120, "prot": 8, "carb": 15, "gor": 3 }
    },
    {
      "tipo": "Jantar",
      "titulo": "Sopa de Legumes com Frango",
      "ingredientes": ["120g frango desfiado", "cenoura", "batata", "abobrinha"],
      "macros": { "kcal": 300, "prot": 25, "carb": 20, "gor": 8 }
    }
  ]
}

IMPORTANTE: O array "refeicoes" DEVE conter exatamente 5 objetos. NÃO omita nenhuma refeição.
`

    const result = await model.generateContent(prompt)
    const responseText = result.response.text()
    
    let jsonPlan
    try {
      jsonPlan = JSON.parse(responseText)
    } catch (e) {
      console.error("Falha ao fazer parse do JSON do Gemini:", responseText)
      return NextResponse.json({ error: "A IA retornou um formato inválido." }, { status: 500 })
    }

    return NextResponse.json(jsonPlan)

  } catch (error: any) {
    console.error("Erro na rota de geração da IA:", error)
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 })
  }
}
