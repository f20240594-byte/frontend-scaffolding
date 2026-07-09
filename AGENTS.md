# AGENTS.md 🤖

**AI Agents powering CivicSense AI**

CivicSense AI uses a multi-agent architecture where different AI models are assigned to tasks that best match their strengths. Each agent has a defined role, input/output contract, trigger condition, and fallback behaviour.

---

## Agent Overview

| Agent ID           | Model                   | Role                                                        | Trigger                                   |
| ------------------ | ----------------------- | ----------------------------------------------------------- | ----------------------------------------- |
| `scheme-assistant` | Claude (Anthropic)      | Conversational scheme eligibility Q&A                       | User opens AI chat or taps scheme action  |
| `complaint-triage` | Claude (Anthropic)      | Auto-categorise and prioritise complaints                   | On complaint submission                   |
| `photo-analyser`   | Gemini Vision (Google)  | Identify civic issue type from complaint photo              | On photo upload in complaint form         |
| `dedup-checker`    | Gemini Vision + ChatGPT | Detect duplicate issue/vendor submissions                   | On new local issue submission             |
| `bio-generator`    | ChatGPT (OpenAI)        | Generate vendor/location bios and scheme summaries          | On new scheme card render or vendor added |
| `local-llm`        | Ollama (Llama 3)        | On-device fallback for offline/low-bandwidth users          | When cloud API is unreachable             |
| `code-assistant`   | Codex (OpenAI)          | Internal: assist developers with boilerplate and API wiring | During development only                   |

---

## Agent Specifications

---

### 1. `scheme-assistant` — Claude (Anthropic)

**Model:** `claude-sonnet-4-20250514`
**Role:** Conversational AI assistant for government scheme eligibility, document checklists, and office routing.

**System Prompt Summary:**

> You are CivicSense AI, a civic assistant for citizens of Hyderabad and Telangana. You help users understand which government schemes they qualify for, what documents they need, and how to apply. You speak in English, Telugu, or Hindi as requested. You have knowledge of all major Telangana state schemes (Rythu Bharosa, Aarogyasri, Kalyana Lakshmi, Indiramma Housing, etc.) and Central government schemes (PM-KISAN, PM SVANidhi, Kisan Credit Card, PM Awas Yojana, etc.). Always recommend the nearest MRO or Mee Seva centre for in-person applications. Be concise, accurate, and empathetic.

**Inputs:**

- User message (text)
- User profile object `{ occupation, income, land_acres, caste, age, district, family_size }`
- Conversation history (last 10 turns)

**Outputs:**

- Conversational response (text)
- Optional structured JSON: `{ matched_schemes: [...], documents_needed: [...], nearest_office: {...} }`

**Trigger:** User sends a message in the AI chat panel, or taps "Ask AI" on a scheme card.

**Fallback:** If Claude API is unavailable → route to `local-llm` (Ollama) with a simplified prompt.

**Example Call:**

```javascript
const response = await fetch('https://api.anthropic.com/v1/messages', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    system: SCHEME_ASSISTANT_SYSTEM_PROMPT,
    messages: [...conversationHistory, { role: 'user', content: userMessage }],
  }),
});
```

---

### 2. `complaint-triage` — Claude (Anthropic)

**Model:** `claude-sonnet-4-20250514`
**Role:** Automatically categorise a submitted complaint, assign it a priority level, and route it to the correct GHMC department.

**Inputs:**

- Complaint description (text)
- Photo analysis result from `photo-analyser` (optional)
- GPS coordinates

**Outputs (JSON):**

```json
{
  "category": "drainage",
  "priority": "urgent",
  "department": "GHMC Drainage Division Zone 3",
  "auto_summary": "Overflowing drain reported at Road No. 12, Ward 42. Risk of waterlogging.",
  "estimated_resolution_days": 3
}
```

**Trigger:** Fires automatically when a complaint is submitted, before it is written to the database.

**Fallback:** Default to `category: "other"`, `priority: "normal"`, route to General Ward Office.

---

### 3. `photo-analyser` — Gemini Vision (Google)

**Model:** `gemini-1.5-pro-vision`
**Role:** Analyse a complaint photo and identify the civic issue type, severity, and relevant tags.

**Inputs:**

- Base64-encoded image from complaint upload
- GPS coordinates (for context)

**Outputs (JSON):**

```json
{
  "detected_issue": "pothole",
  "severity": "high",
  "confidence": 0.91,
  "tags": ["road damage", "large pothole", "night hazard"],
  "suggested_category": "Roads & Potholes",
  "suggested_priority": "urgent"
}
```

**Trigger:** Fires when a user uploads a photo in the complaint form, before the form is submitted.

**Fallback:** If Gemini Vision is unavailable or confidence < 0.5 → skip auto-category, let user select manually.

**Example Call:**

```javascript
const result = await geminiVision.generateContent({
  contents: [
    {
      parts: [
        {
          text: 'Identify the civic infrastructure issue in this image. Return JSON with: detected_issue, severity (low/medium/high), confidence (0-1), tags, suggested_category.',
        },
        { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
      ],
    },
  ],
});
```

---

### 4. `dedup-checker` — Gemini Vision + ChatGPT

**Model:** Gemini Vision (image similarity) + `gpt-4o` (text fuzzy match)
**Role:** Detect if a newly submitted local issue or vendor already exists in the database, preventing fragmented duplicate entries.

**Sub-agents:**

#### 4a. Image Similarity (Gemini Vision)

- Embeds the new photo and compares against existing issue photos within a 100m radius.
- If cosine similarity > 0.85 → flag as probable duplicate.

#### 4b. Name/Description Fuzzy Match (ChatGPT)

- Uses `gpt-4o` to compare new issue description against existing issue titles.
- Handles: spelling variants, language mixing (Hinglish/Telugu-English), abbreviations.

**Inputs:**

- New issue: `{ photo_base64, description, lat, lng }`
- Candidate existing issues from DB within 200m radius

**Outputs:**

```json
{
  "is_duplicate": true,
  "matched_issue_id": "ISS-4821",
  "confidence": 0.88,
  "action": "merge_or_upvote"
}
```

**Trigger:** On every new local issue submission.

**Fallback:** If both APIs unavailable → allow submission, flag for manual review.

---

### 5. `bio-generator` — ChatGPT (OpenAI)

**Model:** `gpt-4o`
**Role:** Generate human-readable summaries for scheme cards (eligibility in plain language), and vendor/location bios for the local map.

**Inputs:**

- Raw scheme JSON `{ name, eligibility_rules, benefit_amount, documents_required }`
- Target language: `en | te | hi`

**Outputs:**

- Plain-language eligibility summary (2–3 sentences)
- Formatted document checklist (bullet list)
- Translated content if language ≠ English (uses ChatGPT multilingual capability)

**Trigger:** On scheme card render if a human-readable summary is not cached.

**Cache:** Summaries are cached in the database for 30 days to minimise API calls.

---

### 6. `local-llm` — Ollama (Llama 3)

**Model:** `llama3:8b` via Ollama local server
**Role:** On-device / low-bandwidth fallback for the scheme assistant and basic FAQ responses when cloud APIs are unreachable.

**Deployment:** Runs on a local Node.js sidecar process on the server OR embedded in a Progressive Web App service worker for edge deployment.

**Capabilities (subset of Claude agent):**

- Answer basic scheme eligibility questions
- Provide document checklists (from pre-loaded JSON corpus)
- Respond in English only (Telugu/Hindi not supported in fallback mode)

**Trigger:** Activated automatically when Claude API returns a 5xx error or times out after 5 seconds.

**Limitation notice shown to user:**

> _"AI Assistant is running in offline mode. Answers may be less detailed. Full AI resumes when connection is restored."_

---

### 7. `code-assistant` — Codex (OpenAI)

**Model:** `gpt-4o` with code execution (via OpenAI Codex / VS Code Copilot integration)
**Role:** Developer productivity agent — used internally during the hackathon to scaffold API routes, generate PostGIS queries, and write unit tests.

**This agent is NOT exposed to end users.** It is a development tool only.

**Use cases during hackathon:**

- Generate Express.js route boilerplate from endpoint spec
- Write PostGIS radius query for issue search
- Generate React component from wireframe description
- Auto-write Jest unit tests for backend controllers

---

## Agent Interaction Diagram

```
User submits complaint
        │
        ├─→ [photo-analyser: Gemini Vision] → category, severity tags
        │
        ├─→ [complaint-triage: Claude] ← photo analysis result
        │       → priority, department, summary
        │
        └─→ Save to DB → Notify user (SMS/WhatsApp)

User asks AI chat
        │
        ├─→ [scheme-assistant: Claude] → conversational response
        │
        └─→ (on API failure) [local-llm: Ollama] → simplified response

User submits local issue
        │
        ├─→ [dedup-checker: Gemini + ChatGPT] → duplicate check
        │       ↓ not duplicate
        └─→ Save to DB → Pin on map
```

---

## API Key Configuration

```env
# Claude (Anthropic)
ANTHROPIC_API_KEY=sk-ant-...

# Gemini (Google)
GEMINI_API_KEY=AIza...

# ChatGPT / Codex (OpenAI)
OPENAI_API_KEY=sk-...

# Ollama (local, no key required)
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=llama3:8b
```

---

## Agent Error Handling Policy

| Scenario                       | Behaviour                                                                                                             |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Claude API timeout (>5s)       | Fallback to Ollama; show offline banner                                                                               |
| Gemini Vision confidence < 0.5 | Skip auto-category; user selects manually                                                                             |
| ChatGPT dedup API down         | Allow submission; flag for manual dedup review                                                                        |
| All cloud APIs down            | Core complaint filing and scheme browsing remain functional (static data); AI features show "temporarily unavailable" |

---

_AGENTS.md · CivicSense AI · Hackathon Edition · 2024_
