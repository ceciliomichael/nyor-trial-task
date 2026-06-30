# Implementation Plan (plan-001)

## 1. UI & Pipeline Flow (Completed)
**Goal:** Build the visual pipeline and routing structure *before* wiring up the backend logic.
- **Actions:**
  - Created a multi-step routed flow using Next.js App Router (`/researcher`, `/producer`, `/qa-guard`).
  - **Design System:** Implemented strict **Flat Design** principles with a bold color palette and dynamic micro-animations (e.g. loaders and fade-ins).
  - Mocked the loading states and the transitions between agents, ensuring `localStorage` safely handled data handoffs between pages.
  - Addressed React Strict Mode double-fire bugs in `use-research.ts` and `use-producer.ts` using `useRef` guards.

## 2. Dependencies & Zod Schema Definition (Completed)
**Goal:** Prepare the environment and define our strict JSON contracts.
- **Actions:**
  - Installed dependencies: `ai`, `@ai-sdk/react`, `zod`, `lucide-react`, `@tavily/core`.
  - Created `src/lib/schemas.ts`.
  - Wrote strict Zod schemas (`ResearcherOutputSchema`, `ProducerSocialSchema`, `ProducerVideoSchema`, `ProducerBlogSchema`, `ProducerFullBundleSchema`, `QAGuardOutputSchema`). Added `claims_used` exactly as requested.

## 3. Building the 3-Agent API Routes (Completed)
**Goal:** Implement the LLM logic in isolated backend routes.
- **Actions:**
  - **Agent 1 (Researcher):** `app/api/agents/researcher/search/route.ts` & `generate/route.ts`. Integrated **Tavily** for live web scraping to ensure topics were grounded in reality, sorting topics algorithmically by `content_potential`.
  - **Agent 2 (Producer):** `app/api/agents/producer/generate-asset/route.ts`. Generates content assets sequentially (Social, Video, Blog) into a unified bundle. Strictly explicitly forbids paraphrasing CTAs.
  - **Agent 3 (QA Guard):** `app/api/agents/qa-guard/generate/route.ts`. 
    - *Phase 1 (Deterministic):* Fast-fails using TypeScript Regex checks for forbidden phrases (e.g., Airbnb, Vrbo, "Check out!").
    - *Phase 2 (LLM):* Evaluates tone and unverifiable claims (must use "building toward").

## 4. The Autonomous Auto-Fix Loop (Completed)
**Goal:** Make the pipeline self-correcting instead of a dead-end.
- **Actions:**
  - Added an `/api/agents/producer/fix` route.
  - If Agent 3 rejects the bundle, the UI shows a "View Broken Assets" button (which dynamically highlights the broken text) and an "Auto-Fix Issues" button.
  - When clicked, Agent 2 ingests Agent 3's feedback and rewrites the bundle to perfectly fix the violations.

## 5. Documentation & Deliverables (Completed)
**Goal:** Finalize the required written artifacts (cost, latency, reliability).
- **Actions:**
  - Instead of an `/eval` dashboard, the adversarial run results were manually verified and officially documented in `docs/DELIVERABLE.md` & `docs/EVALUATION.md`.
  - Detailed the fast-fail architecture, catch-rates, prompt-injection immunity, and scaling notes.
