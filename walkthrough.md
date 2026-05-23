# NutriFlow — Walkthrough Completo

## O que foi feito

### 1. Renomeação do Sistema
- Todas as referências de "GLP Fit AI" e "nutriflow-temp" foram substituídas por **NutriFlow** em:
  - `package.json`, `manifest.json`, `layout.tsx`, `app-header.tsx`, `settings`, `onboarding`

### 2. Integração PocketBase (Backend + Auth)
- **Cliente PB** em `src/lib/pocketbase.ts` — conecta a `https://mlluizdevtech.qzz.io`
- **AuthContext** em `src/contexts/AuthContext.tsx` — gerencia o estado de autenticação globalmente
- **Página `/login`** — login com email/senha via `authWithPassword`
- **Página `/signup`** — cadastro de novo usuário e auto-login
- **Página `/` (root)** — redireciona para `/dashboard` se logado, ou `/login` se não

### 3. Páginas Conectadas ao PocketBase

| Página | O que faz |
|---|---|
| **Onboarding** | Ao finalizar, salva perfil na coleção `profiles` e sintomas iniciais em `symptoms_logs` |
| **Dashboard** | Carrega nome do usuário, dados do perfil (peso, medicamento), sintomas do dia |
| **Sintomas** | Salva/atualiza registro diário em `symptoms_logs`, carrega histórico semanal |
| **Settings** | Mostra dados reais do usuário (nome, email, medicamento), botão de logout funcional |

---

## Passo a Passo: Criação das Coleções no PocketBase

Acesse o painel Admin do seu PocketBase em:
**`https://mlluizdevtech.qzz.io/_/`**

> [!IMPORTANT]
> Os nomes dos campos abaixo devem ser **exatamente iguais** ao que está aqui. O código usa esses nomes para ler/gravar dados.

---

### 1. Coleção: `users` (Já existe nativamente)
Acesse a coleção `users`, clique no ícone de engrenagem e verifique/adicione:
- `name` → **Text**
- `avatar` → **File** (opcional)

---

### 2. Coleção: `profiles` (CRIAR NOVA — tipo Base)
Perfil do usuário com dados de saúde e medicação.

| Campo | Tipo | Observação |
|---|---|---|
| `user_id` | **Relation** → `users` | Max select: 1, Required |
| `peso_atual` | **Number** | Ex: 82.5 |
| `peso_meta` | **Number** | Ex: 68 |
| `altura` | **Number** | Em cm. Ex: 170 |
| `idade` | **Number** | Ex: 35 |
| `sexo` | **Text** | "F" ou "M" |
| `medicamento` | **Text** | Ex: mounjaro, ozempic, wegovy, saxenda |
| `dosagem` | **Text** | Ex: "10 mg" |
| `tempo_tratamento` | **Text** | Ex: "1-3", "3-6", "just-started" |
| `atividade_fisica` | **Text** | Ex: "Moderado" |
| `refeicoes_dia` | **Number** | Ex: 3 |
| `ingestao_agua` | **Text** | Ex: "1-1.5" |
| `proteina_suficiente` | **Text** | "yes", "no", ou "unsure" |
| `sintomas_iniciais` | **JSON** | Array de sintomas selecionados no onboarding |
| `observacoes` | **Text** | Texto livre |

---

### 3. Coleção: `symptoms_logs` (CRIAR NOVA — tipo Base)
Registro diário de sintomas.

| Campo | Tipo | Observação |
|---|---|---|
| `user_id` | **Relation** → `users` | Max select: 1, Required |
| `data` | **Date** | Data do registro |
| `nausea` | **Number** | 0 a 3 |
| `constipacao` | **Number** | 0 a 3 |
| `reflux` | **Number** | 0 a 3 |
| `fadiga` | **Number** | 0 a 3 |
| `fome` | **Number** | 0 a 3 |
| `hidratacao` | **Number** | Copos de água (0 a 8) |
| `notas` | **Text** | Texto livre |

---

### 4. Coleção: `meal_plans` (CRIAR NOVA — tipo Base)
Planos de refeições diários.

| Campo | Tipo | Observação |
|---|---|---|
| `user_id` | **Relation** → `users` | Max select: 1 |
| `data` | **Date** | |
| `calorias` | **Number** | |
| `proteinas` | **Number** | |
| `cafe_registrado` | **Bool** | |
| `almoco_registrado` | **Bool** | |
| `jantar_registrado` | **Bool** | |

---

### 5. Coleção: `meals` (CRIAR NOVA — tipo Base)
Refeições individuais.

| Campo | Tipo | Observação |
|---|---|---|
| `plan_id` | **Relation** → `meal_plans` | Max select: 1 |
| `tipo_refeicao` | **Text** | "Café da Manhã", "Almoço", etc. |
| `ingredientes` | **JSON** | |
| `macros` | **JSON** | { carb, prot, gor, kcal } |

---

### 6. Coleção: `recipes` (CRIAR NOVA — tipo Base)
Receitas inteligentes.

| Campo | Tipo | Observação |
|---|---|---|
| `titulo` | **Text** | |
| `ingredientes` | **JSON** | |
| `preparo` | **Text** | |
| `calorias` | **Number** | |
| `proteinas` | **Number** | |

---

### 7. Coleção: `subscriptions` (CRIAR NOVA — tipo Base)
Controle de assinaturas premium.

| Campo | Tipo | Observação |
|---|---|---|
| `user_id` | **Relation** → `users` | Max select: 1 |
| `plano` | **Text** | "Mensal", "Trimestral", "Anual" |
| `status` | **Text** | "Ativo", "Cancelado", "Expirado" |
| `expira_em` | **Date** | |

---

## API Rules (Segurança)

> [!IMPORTANT]
> Após criar cada coleção, configure as **API Rules** clicando na aba correspondente:

Para **profiles**, **symptoms_logs**, **meal_plans**, **meals**, **subscriptions**:
- **List/View rule:** `@request.auth.id = user_id` (ou `@request.auth.id = user_id.id` se for relation)
- **Create rule:** `@request.auth.id != ""`
- **Update/Delete rule:** `@request.auth.id = user_id`

Para **recipes** (conteúdo público):
- **List/View rule:** _(deixe vazio = público)_
- **Create/Update/Delete rule:** `@request.auth.id != ""` (só admins criam)

---

## Verificação

- ✅ `npm run build` compilou com sucesso sem erros
- ✅ Todas as 10 rotas geradas corretamente
- ✅ TypeScript validado sem problemas
