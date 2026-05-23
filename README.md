<div align="center">
  <img src="public/globe.svg" alt="NutriFlow Logo" width="120" />
  <h1>🥑 NutriFlow</h1>
  <p><strong>Seu assistente nutricional inteligente movido a IA.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js" />
    <img src="https://img.shields.io/badge/PocketBase-Database-blue?style=for-the-badge&logo=pocketbase" alt="PocketBase" />
    <img src="https://img.shields.io/badge/Gemini-AI-orange?style=for-the-badge&logo=google" alt="Gemini AI" />
    <img src="https://img.shields.io/badge/TypeScript-Ready-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  </p>
</div>

<br />

O **NutriFlow** é uma aplicação web progressiva desenvolvida para ajudar pacientes e usuários a manterem um acompanhamento nutricional detalhado, oferecendo cardápios e receitas dinâmicas geradas inteiramente por Inteligência Artificial (Google Gemini) com base no perfil, metas de saúde e medicamentos em uso (como agonistas de GLP-1).

---

## ✨ Principais Funcionalidades

- 🧠 **Cardápios Inteligentes com IA**: Geração de cardápios com 5 refeições baseados nos dados e sintomas do usuário.
- 🥘 **Receitas Dinâmicas**: Sugestões automáticas de receitas saborosas, ricas em proteínas e com ingredientes acessíveis do Brasil.
- 👤 **Onboarding e Perfis Customizados**: Acompanhe peso, histórico de dietas e uso de medicação.
- 📊 **Monitoramento de Sintomas**: Logs diários para rastrear impactos de medicações no bem-estar.
- 🔒 **Banco de Dados Realtime**: Backend super rápido e integrado utilizando PocketBase.

---

## 🛠️ Tecnologias Utilizadas

| Frontend | Backend & DB | Inteligência Artificial |
| :--- | :--- | :--- |
| **Next.js 15** (App Router) | **PocketBase** | **Google Gemini** |
| React 19 | SDK Oficial (`pocketbase`) | SDK (`@google/generative-ai`) |
| Tailwind CSS | REST APIs Nativas | Model: `gemini-flash-lite-latest` |

---

## 🚀 Como Rodar o Projeto

### 1. Clonar o repositório
```bash
git clone https://github.com/seu-usuario/NutriFlow.git
cd NutriFlow
```

### 2. Instalar as dependências
```bash
npm install
```

### 3. Configurar as Variáveis de Ambiente
Crie um arquivo `.env.local` na raiz do projeto com as seguintes credenciais:

```env
# Chave da API do Google Gemini (Gere em: aistudio.google.com)
GEMINI_API_KEY=sua_chave_aqui_AIzaSy...
```

*Nota: A URL do PocketBase já está configurada diretamente no cliente em `src/lib/pocketbase.ts`.*

### 4. Rodar o servidor de desenvolvimento
```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) no seu navegador para ver o resultado.

---

## 📦 Configuração do PocketBase (Banco de Dados)

O aplicativo requer que as seguintes coleções existam no seu PocketBase:

1. **`users`**: Tabela padrão de autenticação do PB.
2. **`profiles`**: Dados médicos e biometria (Relation com `users`).
3. **`symptoms_logs`**: Rastreio de sintomas diários (Relation com `users`).
4. **`meal_plans`**: Cabeçalhos dos cardápios gerados (Relation com `users`).
5. **`meals`**: Refeições individuais conectadas aos cardápios.
6. **`recipes`**: Repositório de receitas criadas.

> **⚠️ Atenção às Regras da API:**
> Certifique-se de **desbloquear** as *API Rules* (List/Search, Create, Update) das tabelas `meals`, `meal_plans` e `recipes` no painel Admin do PocketBase. Caso contrário, o salvamento da IA retornará erro `403 Forbidden`.

---

## 🤝 Como Contribuir

1. Faça um Fork do projeto.
2. Crie uma Branch para a sua feature (`git checkout -b feature/NovaFeature`).
3. Faça o Commit das suas mudanças (`git commit -m 'Add: Nova feature incrível'`).
4. Faça o Push para a Branch (`git push origin feature/NovaFeature`).
5. Abra um Pull Request.

---

<div align="center">
  Feito com 💙 para revolucionar o acompanhamento nutricional.
</div>
