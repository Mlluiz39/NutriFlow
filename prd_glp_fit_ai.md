# PRD — NutriFlow
## Plataforma Inteligente para Usuários GLP-1 (Mounjaro / Tirzepatida / Ozempic)

---

# 1. Visão Geral do Produto

## Nome do Produto
NutriFlow

## Descrição
O NutriFlow é uma plataforma nutricional inteligente focada em usuários que utilizam medicamentos agonistas GLP-1 como:

- Mounjaro (Tirzepatida)
- Ozempic
- Wegovy
- Saxenda

O sistema auxilia usuários durante o processo de emagrecimento saudável através de:

- cardápios personalizados
- receitas inteligentes
- acompanhamento nutricional
- hidratação
- controle de sintomas
- evolução corporal
- adesão alimentar

O produto será:

- Mobile-first
- Responsivo
- PWA instalável
- Preparado para app mobile futuro
- Moderno e altamente visual

---

# 2. Objetivo do Produto

## Problema
Usuários que utilizam GLP-1 frequentemente enfrentam:

- dificuldade alimentar
- baixa ingestão proteica
- desidratação
- náusea
- constipação
- perda de massa magra
- falta de organização alimentar
- dificuldade em manter consistência nutricional

## Solução
Criar uma plataforma inteligente capaz de:

- gerar cardápios personalizados
- incentivar hábitos saudáveis
- monitorar sintomas
- melhorar adesão alimentar
- aumentar ingestão proteica
- acompanhar evolução corporal
- melhorar experiência do usuário durante o tratamento

---

# 3. Público-Alvo

## Público Primário

- Usuários de Mounjaro
- Usuários de Ozempic
- Usuários de Wegovy
- Usuários de Saxenda

## Público Secundário

- Nutricionistas
- Clínicas de emagrecimento
- Médicos integrativos
- Personal trainers

---

# 4. Objetivos do MVP

## MVP Inicial

O MVP deve permitir:

- cadastro de usuários
- onboarding personalizado GLP-1
- geração de cardápio IA
- dashboard nutricional
- acompanhamento de hidratação
- controle de sintomas
- geração de receitas inteligentes
- lista de compras automática

---

# 5. Funcionalidades Principais

---

# 5.1 Onboarding Inteligente GLP-1

## Objetivo
Coletar dados necessários para personalização do plano alimentar.

## Dados Coletados

- nome
- idade
- sexo
- peso atual
- peso meta
- altura
- nível atividade física
- medicamento utilizado
- dosagem semanal
- tempo de tratamento
- sintomas atuais
- restrições alimentares
- alergias
- preferências alimentares
- quantidade refeições diárias

## UX

- onboarding multi-step
- barra de progresso
- visual premium
- animações suaves
- mobile-first

---

# 5.2 Dashboard Inteligente

## Objetivo
Exibir evolução nutricional e corporal do usuário.

## Widgets

- peso atual
- peso perdido
- IMC
- hidratação diária
- proteína consumida
- calorias
- evolução semanal
- sintomas
- energia diária
- adesão alimentar

## Requisitos

- estilo visual Power BI
- gráficos animados
- atualização em tempo real
- dark mode

---

# 5.3 Geração de Cardápios IA

## Objetivo
Gerar automaticamente cardápios personalizados.

## Regras Nutricionais

Priorizar:

- alta proteína
- hidratação
- refeições leves
- digestão confortável
- controle de fome
- alimentos anti-inflamatórios

Evitar:

- excesso gordura
- refeições pesadas
- ultraprocessados
- excesso açúcar

## Estrutura do Plano

- café da manhã
- almoço
- jantar
- lanches
- ceia

## Recursos

- plano semanal
- regeneração automática
- substituições inteligentes
- ajuste por sintomas

---

# 5.4 Receitas Inteligentes

## Objetivo
Gerar receitas adaptadas para usuários GLP-1.

## Características

- pequenas porções
- preparo rápido
- alta proteína
- fibras equilibradas
- digestão leve

## Dados da Receita

- ingredientes
- modo preparo
- tempo preparo
- calorias
- proteínas
- carboidratos
- gorduras

---

# 5.5 Rastreador de Sintomas

## Objetivo
Permitir acompanhamento diário dos sintomas.

## Registro Diário

- náusea
- refluxo
- constipação
- fadiga
- apetite
- hidratação
- disposição

## Recursos

- histórico
- gráficos
- insights IA

---

# 5.6 IA Nutricional Educativa

## Objetivo
Atuar como assistente nutricional educativa.

## Permitido

- dicas saudáveis
- incentivo hidratação
- lembrete proteínas
- motivação
- educação alimentar

## Proibido

- diagnóstico médico
- prescrição
- alteração medicação
- ajuste dosagem

## Aviso Obrigatório

“O aplicativo não substitui acompanhamento médico ou nutricional.”

---

# 5.7 Lista de Compras Inteligente

## Objetivo
Gerar lista baseada no cardápio.

## Recursos

- categorias automáticas
- checkbox
- exportação PDF
- compartilhamento

---

# 5.8 Sistema Premium

## Plano Gratuito

- recursos limitados
- quantidade limitada de cardápios

## Plano Premium

- IA ilimitada
- PDFs
- histórico completo
- dashboards avançados
- relatórios
- receitas ilimitadas

## Gateways

- Stripe
- Mercado Pago

---

# 6. Requisitos Funcionais

| ID | Requisito |
|---|---|
| RF001 | Usuário deve criar conta |
| RF002 | Usuário deve realizar login |
| RF003 | Sistema deve gerar cardápios IA |
| RF004 | Sistema deve calcular macros |
| RF005 | Usuário deve registrar sintomas |
| RF006 | Sistema deve gerar receitas |
| RF007 | Sistema deve gerar lista compras |
| RF008 | Sistema deve enviar notificações |
| RF009 | Sistema deve exportar PDFs |

---

# 7. Requisitos Não Funcionais

| ID | Requisito |
|---|---|
| RNF001 | Mobile-first |
| RNF002 | Responsivo |
| RNF003 | PWA |
| RNF004 | Dark mode |
| RNF005 | Performance otimizada |
| RNF006 | SEO otimizado |
| RNF007 | Segurança LGPD |
| RNF008 | Offline parcial |

---

# 8. Banco de Dados

## Tabelas Principais

### users

- id
- nome
- email
- avatar
- created_at

### profiles

- peso_atual
- peso_meta
- altura
- medicamento
- dosagem
- atividade_fisica

### meal_plans

- user_id
- data
- calorias
- proteinas

### meals

- tipo_refeicao
- ingredientes
- macros

### recipes

- titulo
- ingredientes
- preparo
- calorias

### symptoms_logs

- nausea
- reflux
- fadiga
- hidratacao

### subscriptions

- plano
- status
- expira_em

---

# 9. Stack Tecnológica

## Frontend

- Next.js 15
- React
- TypeScript
- TailwindCSS
- shadcn/ui
- Framer Motion

## Backend

- Supabase
- PostgreSQL
- Edge Functions

## IA

- OpenAI
- Gemini

## Infraestrutura

- Vercel
- Supabase Cloud

---

# 10. UX/UI

## Estilo Visual

- premium
- clean
- moderno
- altamente visual
- estilo BI fitness

## Inspirações

- Apple Health
- MyFitnessPal
- Fitia
- Noom
- Lifesum

## Recursos Visuais

- gráficos modernos
- cards grandes
- gradientes suaves
- micro animações
- skeleton loading

---

# 11. Arquitetura Recomendada

```txt
/apps
  /web
  /mobile

/packages
  /ui
  /types
  /utils

/supabase
  /functions
  /migrations
```

---

# 12. Segurança e Compliance

## Segurança

- JWT
- RLS Supabase
- Criptografia
- Rate limiting
- Proteção APIs

## Compliance

- LGPD
- Política privacidade
- Consentimento usuário

## Disclaimer Médico

O sistema deve informar claramente:

- não substitui médicos
- não substitui nutricionistas
- não altera medicação
- caráter educativo

---

# 13. Roadmap

## Fase 1 — MVP

- login
- onboarding
- dashboard
- IA básica
- cardápios

## Fase 2

- scanner IA
- OCR alimentos
- exportação PDF
- notificações push

## Fase 3

- IA conversacional
- integração wearables
- comunidade
- gamificação

---

# 14. KPIs

## Métricas

- retenção usuários
- tempo médio uso
- conversão premium
- perda peso média
- cardápios gerados
- receitas geradas

---

# 15. Diferenciais Competitivos

- foco exclusivo GLP-1
- IA nutricional personalizada
- UX premium
- dashboard BI
- rastreamento sintomas
- alimentação inteligente
- foco saciedade e proteína

---

# 16. Monetização

## Planos

- mensal
- trimestral
- anual

## Upsells

- ebooks
- receitas premium
- integração nutricionistas
- planos personalizados

---

# 17. Critérios de Aceitação MVP

✅ Cadastro funcionando

✅ Login social

✅ Onboarding GLP-1

✅ Dashboard funcional

✅ Cardápio IA

✅ Receitas inteligentes

✅ Lista compras

✅ Registro sintomas

✅ PWA instalável

✅ Responsivo completo

✅ Dark mode

