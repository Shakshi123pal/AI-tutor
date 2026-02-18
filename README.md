# 🎓 AI Tutor – Placement Preparation Assistant

##  Overview
AI Tutor is a multi-modal placement preparation assistant built using Node.js and LangGraph-inspired agent orchestration.

It helps users learn predefined placement topics like:
- MERN Stack
- System Design
- DSA
- Aptitude

The system follows an agent-based flow:
Guardrail → Researcher → Media Engine → Duration Control

---

##  Features

### 1️⃣ Guardrails
- Validates whether the question is placement-related
- Blocks irrelevant or harmful prompts
- Returns user-friendly error message if invalid

### 2️⃣ Duration Control
- User can select explanation duration (2–5 minutes)
- Backend adjusts explanation length accordingly

### 3️⃣ Multi-Modal Support
- 📄 Text Explanation
- 🖼 Architecture Diagram (Generated dynamically)
- 💻 Code Examples
- 🔊 Audio Walkthrough (TTS)

### 4️⃣ Clean UI
- Simple responsive frontend
- Structured content sections
- Audio player integration

---

##  Agent Architecture (Logic Flow)

### Node A – Guardrail Agent
Validates placement relevance.

### Node B – Researcher Agent
Generates structured step-by-step explanation.

### Node C – Media Engine
Generates:
- Architecture diagram (SVG based)
- Code sample
- Audio walkthrough

### Edge Logic
Uses selected duration parameter to control explanation length.

---

## 🛠 Tech Stack

- Node.js
- Express.js
- LangGraph-inspired orchestration
- Groq API (LLM-based audio script)
- gTTS (Text to Speech)
- HTML + CSS (Frontend)

---

##  Project Structure

```
AI-TUTOR/
│
├── public/
│ ├── index.html
│ ├── images/
│ └── teacher.png
│
├── src/
│ ├── agents/
│ ├── graph/
│ ├── nodes/
│ ├── routes/
│ ├── middleware/
│ └── app.js
│
├── server.js
├── package.json
└── README.md
```
