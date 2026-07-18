# FIFA Aura-OS: Multi-Agent Stadium Operating System

FIFA Aura (Aura-OS) is an intelligent, multi-agent stadium operating system designed for the **FIFA World Cup 2026**. Rather than using traditional, siloed management tools, Aura-OS links stadium layers—such as gates, concessions, emergency networks, volunteer squads, and public transit systems—under a central AI Orchestrator.

---

## 🌟 Key Features

### 1. Multi-Agent AI Console
*   **Orchestrator Agent**: Roots messages, tracks state, and coordinates specialized assistants.
*   **Crowd Intelligence Agent**: Monitors gate turnstile flow and concession queue congestion.
*   **Emergency Response Agent**: Responds to incident reports, calculates evacuations, and drafts SOP steps.
*   **Volunteer Assistant Agent**: Matches bilingual volunteers with gates and queries policy databases.
*   **Accessibility Agent**: Provides voice and visual directions tailored to mobility or sensory profiles.

### 2. Interactive Map Simulator
*   **Dynamic Canvas Visuals**: Shows real-time crowd heatmaps, gate status indicators, and obstacle overlays.
*   **Custom Navigation Paths**: Renders routes for ticket arrivals and accessible paths (elevators/ramps).
*   **Emergency Overlays**: Visualizes evacuation directions during critical alerts.

### 3. Role-Based Dashboards
*   **Fan App**: Provides ticket OCR upload simulation, language translations, and speech feedback.
*   **Volunteer Terminal**: Tracks assigned tasks and provides a policy RAG assistant.
*   **Organizer Hub**: Displays energy logs, transit delays, and sustainability reports.
*   **Security & Emergency Console**: Manages turnstiles, logs incidents, and reviews evacuation plans.

---

## 🛠️ Technology Stack

*   **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism design, custom grids), JavaScript (Canvas drawing, Web Audio API, Speech Synthesis).
*   **System Models**: Designed to run on Gemini 1.5 Pro (complex planning/reasoning) and Gemini 1.5 Flash (low-latency operations/translations).
*   **Database Schema**: Designed for PostgreSQL with the `pgvector` extension.

---

## 📁 Repository Layout

```
├── docs/
│   ├── fifa_ai_os_docs.md      # Comprehensive 21-section system blueprint
│   ├── pitch_deck.md           # 12-slide pitch deck with presenter notes
│   └── demo_script.md          # 5-minute live demonstration script
├── index.html                  # Main Web Portal HTML structure
├── styles.css                  # UI Design System and animations
├── app.js                      # Multi-agent controller and canvas simulator
└── README.md                   # Project overview & running instructions
```

---

## 🚀 Running the Project

1.  Clone this repository to your local system.
2.  Open `index.html` directly in any modern web browser, or serve it using a local development server (e.g., Live Server in VS Code, or python simple server):
    ```bash
    python -m http.server 8000
    ```
3.  Navigate to `http://localhost:8000` to view the interactive dashboard.
