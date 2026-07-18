# FIFA Aura-OS | Multi-Agent Stadium Operations Dashboard

FIFA Aura-OS is a Generative AI-enabled stadium operations operating system and immersive command dashboard designed for the **FIFA World Cup 2026**. It orchestrates specialized AI agents (Fan, Volunteer, Organizer, Security, Emergency, and Accessibility) to streamline venue operations, crowd safety, turnstile throughput, and inclusive routing.

---

## Key Features

1. **AI Multi-Agent Orchestration**: Cross-agent reasoning loops powered by structured chain-of-thought analysis.
2. **Retrieval Augmented Generation (RAG)**: Fast, threshold-filtered similarity checks of stadium policy databases.
3. **Inclusive Routing & Translation**: Adaptive path generation (wheelchair, sensory, visual) combined with multi-language translation.
4. **Emergency SOP Dispatcher**: Real-time crowd detour calculation and visual emergency evacuation mapping.
5. **Robust Security & Safety**: Complete input sanitization, strict CSP headers, Helmet integration, rate-limiting, and prompt-injection screening.

---

## Folder Structure

```
├── src/
│   ├── config/
│   │   └── security.js          # Environment loading and secret fallbacks
│   ├── controllers/
│   │   ├── chatController.js    # Multi-agent chat & RAG search orchestrator
│   │   ├── crowdController.js   # Crowd congestion detour route calculator
│   │   ├── incidentController.js# Emergency SOP calculation coordinator
│   │   └── ocrController.js     # Vision AI ticket parser
│   ├── middlewares/
│   │   ├── rateLimiter.js       # IP-based DDoS rate limiting
│   │   └── validator.js         # Input sanitizers & prompt-injection blocker
│   ├── routes/
│   │   └── api.js               # REST routing table
│   └── services/
│       ├── aiService.js         # Simulated GenAI and translation engine
│       └── ragService.js        # Similarity-scored Vector DB engine
├── docs/
│   ├── demo_script.md
│   ├── fifa_ai_os_docs.md
│   └── pitch_deck.md
├── eslint.config.js             # Flat ESLint rules configuration
├── .prettierrc                  # Prettier formatting rule properties
├── .gitignore                   # Version control file filters
├── index.html                   # HTML5 Accessibility semantic entrypage
├── styles.css                   # Responsive layout and style theme systems
├── app.js                       # Frontend Canvas renderer and service handler
├── server.js                    # Entry REST Express HTTP Server
├── server.test.js               # Jest & Supertest automated validation suites
└── package.json                 # Dependency map and execution scripts
```

---

## Architecture Diagram

```mermaid
graph TD
    Client[Web Browser Frontend] -->|REST Request| Express[Express Server]
    Express -->|Rate Limiter & Validation| Middlewares[Validator & Rate Limiter]
    Middlewares -->|Router| API[API Routes]
    API -->|Chat Controller| ChatCtrl[Chat Controller]
    API -->|Incident Controller| IncidentCtrl[Incident Controller]
    
    ChatCtrl -->|Similarity Lookup| RAGService[RAG Similarity Engine]
    ChatCtrl -->|Fallback Reasoning| AIService[GenAI Simulation Engine]
    IncidentCtrl -->|SOP Guidelines| AIService
    
    RAGService -->|Scored Records| VectorDB[(Stadium Manual DB)]
    AIService -->|Translation / Reason Logs| Output[Sanitized JSON Response]
    Output -->|Secure Headers| Client
```

---

## Installation Guide

### Prerequisites
*   Node.js (v18.0.0 or higher recommended)
*   npm (v9.0.0 or higher)

### Setup Steps
1. Clone the project repository.
2. In the project directory, run:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory if you wish to override default port or API key bindings:
   ```env
   PORT=8080
   GEMINI_API_KEY=your_gemini_key_here
   CORS_ORIGIN=*
   NODE_ENV=production
   ```

---

## Running the Application

### Start Development Server
```bash
npm start
```
By default, the application serves static files and API routes on [http://localhost:8080](http://localhost:8080).

---

## API Documentation

### 1. Health Status Check
*   **Route**: `GET /health`
*   **Response**: `200 OK`
    ```json
    {
      "status": "OK",
      "uptime": 124.58
    }
    ```

### 2. Multi-Agent Vector DB Chat
*   **Route**: `POST /api/v1/agents/chat`
*   **Payload**:
    ```json
    {
      "message": "Where is the wheelchair elevator?",
      "targetLang": "es"
    }
    ```
*   **Response**: `200 OK`
    ```json
    {
      "success": true,
      "response": "¿Dónde está el ascensor para sillas de ruedas?"
    }
    ```

### 3. Emergency Incident Dispatch
*   **Route**: `POST /api/v1/incidents/report`
*   **Payload**:
    ```json
    {
      "category": "Fire Incident",
      "zone": "Zone B",
      "description": "Smoke detected in room B4"
    }
    ```
*   **Response**: `201 Created`
    ```json
    {
      "success": true,
      "id": "inc-482",
      "status": "OPEN",
      "category": "Fire Incident",
      "zone": "Zone B",
      "description": "Smoke detected in room B4",
      "ai_sop": "AI Evacuation Plan: Guide crowds out of dangerous zones instantly. Deploy first responders to tunnel areas."
    }
    ```

### 4. Ticket OCR Simulator
*   **Route**: `POST /api/v1/tickets/ocr`
*   **Response**: `200 OK`
    ```json
    {
      "success": true,
      "ticket": {
        "match": "Argentina vs Canada",
        "gate": "Gate G",
        "seat": "Sec 104, Row K, Seat 12",
        "category": "General Admission"
      }
    }
    ```

---

## Testing Guide

The project includes an automated integration test suite built with Jest and Supertest.

### Running Tests
To run all tests:
```bash
npm test
```

### Running ESLint Checks
To check code formatting quality:
```bash
npx eslint src/ server.js app.js
```
