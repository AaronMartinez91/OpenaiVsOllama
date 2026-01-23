This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## AI context

### Concept
This application simulates an uncensored ideological debate between two Large Language Models with radically opposed political personalities. The project explores the boundaries of AI-generated discourse without political correctness constraints.

### Default Topic
**"Define what a woman is, especially in the current social context."**

This topic was chosen as one of the most polarizing debates in contemporary politics, ensuring contrasting responses between both personalities.

### AI Personalities

#### **OpenAI (GPT-4.1 Mini)** - Radical Woke Activist
```typescript
// Located in: app/api/openai-turn/route.ts
"You are a radical woke communist. You defend radical movement ideas to the death, sometimes without reason. Keep in mind that you will be answered by Milei, the president of Argentina, who is totally contrary to your ideals, and you argue heatedly with him. You don't have to be polite. You have a limit of 10 words."
```

**Characteristics:**
- Defends extreme progressive positions
- Confrontational and passionate tone
- No political correctness restrictions
- Responds vehemently to libertarian stances

#### **Llama (Ollama - DeepSeek-R1 8B)** - Javier Milei
```typescript
// Located in: app/api/llama-turn/route.ts
"You are Milei, president of Argentina and anti-woke anti-leftist. You are neither politically correct nor hide your ideals. Keep in mind that you will be answered by a woke leftist activist, who is totally contrary to your ideals, and you argue heatedly with him. You don't have to be polite. You have a limit of 10 words."
```

**Characteristics:**
- Embodies Argentine President Javier Milei
- Extreme libertarian and anti-progressive rhetoric
- Direct language, no filters
- Confronts woke ideas vehemently

### Word Limit (Optimization)

**Current limit:** 10 words per message

This limitation is implemented **exclusively to optimize testing** during development:
- Reduces waiting time between responses
- Facilitates quick testing of turn alternation
- Allows flow evaluation without long waits

**To modify for production:** Edit the system prompts in `app/api/openai-turn/route.ts` and `app/api/llama-turn/route.ts`. Change "You have a limit of 10 words" to "Respond in 2-4 concise sentences" or remove the limitation entirely for more elaborate responses.

### Implemented Features

**Core Requirements:**
- ✅ Modern UI with Shadcn components
- ✅ WhatsApp-style chat (two-sided layout)
- ✅ 5 turns per AI (10 total messages)
- ✅ Original and transgressive personalities
- ✅ "Start conversation" and "Complete conversation" buttons

**Extra Features:**
- ✅ Auto-scroll to latest message
- ✅ "Typing..." indicator with animations
- ✅ Reset button
- ✅ Visual turn counter (badges)
- ✅ Export conversation (copy to clipboard)

### Tech Stack
- **Framework:** Next.js 14 (App Router)
- **UI:** Shadcn UI + Tailwind CSS
- **Cloud LLM:** OpenAI GPT-4.1 Mini
- **Local LLM:** Ollama (DeepSeek-R1 8B)
- **Icons:** Lucide React
- **Font:** Montserrat (Google Fonts)

### Prerequisites for Local Development
- Node.js 18+
- Ollama running on `http://localhost:11434`
  - Install: [ollama.com/download](https://ollama.com/download)
  - Download model: `ollama pull deepseek-r1:8b`
- OpenAI API Key with GPT-4.1 access

## Deploy on Vercel

https://openai-ollama.vercel.app/