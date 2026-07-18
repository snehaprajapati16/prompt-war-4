/* ==========================================================================
   AURA-OS CORE CONTROL LOGIC (CLIENT)
   Sanitized inputs, performance animation rendering, and REST API integration.
   ========================================================================== */

(function () {
  'use strict';

  // --- Global App State ---
  const state = {
    theme: 'dark',
    activeTab: 'dashboard-view',
    adminModel: 'gemini-1.5-pro',
    agentTemperature: 0.2,
    vectorThreshold: 0.75,
    queryCount: 1824,
    gateBStatus: 'OPEN',
    mapState: 'NORMAL', // NORMAL, BOTTLENECK_B, EMERGENCY_B, PATH_TICKET, PATH_ACCESS
    ticketParsed: false,
    accessibilityPrefs: {
      wheelchair: true,
      sensory: false,
      visual: false
    }
  };

  // --- Backend API Base URL ---
  const API_BASE = '/api/v1';

  // --- DOM References ---
  const DOM = {
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    navItems: document.querySelectorAll('.nav-item'),
    viewSections: document.querySelectorAll('.view-section'),
    consoleLogs: document.getElementById('consoleLogs'),
    clearConsoleBtn: document.getElementById('clearConsoleBtn'),
    quickConcessionSurge: document.getElementById('quickConcessionSurge'),
    quickEmergencyTrigger: document.getElementById('quickEmergencyTrigger'),
    quickTransitDelay: document.getElementById('quickTransitDelay'),
    ticketUploadArea: document.getElementById('ticketUploadArea'),
    parsedTicketCard: document.getElementById('parsedTicketCard'),
    fanLangSelect: document.getElementById('fanLangSelect'),
    fanChatInput: document.getElementById('fanChatInput'),
    fanSubmitChat: document.getElementById('fanSubmitChat'),
    fanVoiceBtn: document.getElementById('fanVoiceBtn'),
    fanVoiceResponse: document.getElementById('fanVoiceResponse'),
    volunteerTasksContainer: document.getElementById('volunteerTasksContainer'),
    volunteerRAGInput: document.getElementById('volunteerRAGInput'),
    volunteerRAGSubmit: document.getElementById('volunteerRAGSubmit'),
    volunteerRAGResponse: document.getElementById('volunteerRAGResponse'),
    transitLogContainer: document.getElementById('transitLogContainer'),
    generateReportBtn: document.getElementById('generateReportBtn'),
    matchDayReportBox: document.getElementById('matchDayReportBox'),
    securityAlertsContainer: document.getElementById('securityAlertsContainer'),
    gateBBadge: document.getElementById('gateBBadge'),
    gateBActionBtn: document.getElementById('gateBActionBtn'),
    gateBFill: document.getElementById('gateBFill'),
    incidentType: document.getElementById('incidentType'),
    incidentZone: document.getElementById('incidentZone'),
    incidentDetails: document.getElementById('incidentDetails'),
    submitIncidentBtn: document.getElementById('submitIncidentBtn'),
    emergencySOPBox: document.getElementById('emergencySOPBox'),
    prefWheelchair: document.getElementById('prefWheelchair'),
    prefSensory: document.getElementById('prefSensory'),
    prefVisual: document.getElementById('prefVisual'),
    generateAccessibilityRoute: document.getElementById('generateAccessibilityRoute'),
    accessibilityOutputBox: document.getElementById('accessibilityOutputBox'),
    adminModelSelect: document.getElementById('adminModelSelect'),
    tempSlider: document.getElementById('tempSlider'),
    tempVal: document.getElementById('tempVal'),
    threshSlider: document.getElementById('threshSlider'),
    threshVal: document.getElementById('threshVal'),
    queryCounter: document.getElementById('queryCounter'),
    stadiumMapCanvas: document.getElementById('stadiumMapCanvas')
  };

  // --- HTML Sanitization Helper to Prevent XSS ---
  function escapeHTML(str) {
    if (typeof str !== 'string') return str;
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }

  // --- Global Client Error boundary ---
  window.addEventListener('error', (event) => {
    logAgent('SYSTEM', `Uncaught Client Error: ${event.message}`, 'system');
  });

  // --- Initial Setup ---
  document.addEventListener('DOMContentLoaded', () => {
    initViewSwitching();
    initThemeToggle();
    initAgentConsole();
    initCanvasMap();
    initSimulators();
    initTicketOCR();
    initTranslations();
    initVolunteerPortal();
    initOrganizerPanel();
    initAdminSettings();
    initAccessibility();
    initEmergencySettings();

    logAgent(
      'SYSTEM',
      'Multi-Agent coordination services live. Use sidebar options or trigger event simulator scenarios.',
      'system'
    );
  });

  // --- UI View Switching ---
  function initViewSwitching() {
    DOM.navItems.forEach((item) => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const tabName = item.getAttribute('data-tab');
        switchTab(tabName);
      });
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const tabName = item.getAttribute('data-tab');
          switchTab(tabName);
        }
      });
    });
  }

  function switchTab(tabName) {
    DOM.navItems.forEach((btn) => {
      const match = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });

    DOM.viewSections.forEach((section) => {
      section.classList.toggle('active', section.id === tabName);
    });

    state.activeTab = tabName;
    logAgent('SYSTEM', `Switched workspace view to: ${tabName.replace('-view', '').toUpperCase()}`, 'system');

    drawStadiumMap();
  }

  // --- Dark/Light Mode Theme Toggle ---
  function initThemeToggle() {
    if (!DOM.themeToggleBtn) return;
    DOM.themeToggleBtn.addEventListener('click', toggleTheme);
    DOM.themeToggleBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleTheme();
      }
    });
  }

  function toggleTheme() {
    if (state.theme === 'dark') {
      document.body.classList.remove('dark-theme');
      document.body.classList.add('light-theme');
      DOM.themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun" aria-hidden="true"></i>';
      state.theme = 'light';
    } else {
      document.body.classList.remove('light-theme');
      document.body.classList.add('dark-theme');
      DOM.themeToggleBtn.innerHTML = '<i class="fa-solid fa-moon" aria-hidden="true"></i>';
      state.theme = 'dark';
    }
    logAgent('SYSTEM', `UI Theme toggled to ${state.theme.toUpperCase()}`, 'system');
    drawStadiumMap();
  }

  // --- Live Multi-Agent Console Logging ---
  function initAgentConsole() {
    if (!DOM.clearConsoleBtn) return;
    DOM.clearConsoleBtn.addEventListener('click', () => {
      DOM.consoleLogs.innerHTML = '';
      logAgent('SYSTEM', 'Console buffer cleared.', 'system');
    });
  }

  function logAgent(agentName, message, type = 'orchestrator') {
    if (!DOM.consoleLogs) return;
    const timestamp = new Date().toLocaleTimeString();
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}-log`;
    entry.setAttribute('tabindex', '0');
    entry.innerHTML = `
            <span class="log-timestamp">[${timestamp}]</span>
            <span class="log-source">[${escapeHTML(agentName.toUpperCase())}]</span>
            <p>${escapeHTML(message)}</p>
        `;
    DOM.consoleLogs.appendChild(entry);
    DOM.consoleLogs.scrollTop = DOM.consoleLogs.scrollHeight;
  }

  // --- Stadium Arena Canvas Map Renderer ---
  let canvasCtx = null;
  let animFrameId = null;

  function initCanvasMap() {
    if (!DOM.stadiumMapCanvas) return;
    const canvas = DOM.stadiumMapCanvas;
    canvasCtx = canvas.getContext('2d');

    function resizeCanvas() {
      const rect = canvas.parentNode.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = 300;
      drawStadiumMap();
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
  }

  function drawStadiumMap() {
    if (!canvasCtx) return;
    const ctx = canvasCtx;
    const w = DOM.stadiumMapCanvas.width;
    const h = DOM.stadiumMapCanvas.height;

    ctx.fillStyle = state.theme === 'dark' ? '#080a0e' : '#e2e8f0';
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;

    ctx.strokeStyle = state.theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1;
    for (let r = 50; r < 140; r += 20) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = state.theme === 'dark' ? 'rgba(0, 210, 122, 0.12)' : 'rgba(0, 210, 122, 0.2)';
    ctx.strokeStyle = state.theme === 'dark' ? 'rgba(0, 210, 122, 0.4)' : 'rgba(0, 210, 122, 0.6)';
    ctx.lineWidth = 2;
    ctx.fillRect(cx - 35, cy - 20, 70, 40);
    ctx.strokeRect(cx - 35, cy - 20, 70, 40);

    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 20);
    ctx.lineTo(cx, cy + 20);
    ctx.stroke();

    ctx.font = '10px Space Grotesk';
    ctx.fillStyle = state.theme === 'dark' ? 'rgba(255,255,255,0.5)' : '#475569';
    ctx.textAlign = 'center';
    ctx.fillText('ZONE A (NORTH)', cx, cy - 70);
    ctx.fillText('ZONE C (SOUTH)', cx, cy + 85);
    ctx.fillText('ZONE B (EAST)', cx + 110, cy + 5);

    drawMapNode(ctx, cx - 90, cy - 30, '#0088ff', 'Conc. 1');
    drawMapNode(ctx, cx + 95, cy - 30, '#0088ff', 'Conc. 2');
    drawMapNode(ctx, cx - 90, cy + 30, '#a855f7', 'Elev. A');
    drawMapNode(ctx, cx + 95, cy + 30, '#a855f7', 'Elev. B');

    drawGateNode(ctx, cx - 140, cy, 'Gate A', '#00d27a');
    drawGateNode(ctx, cx + 140, cy, 'Gate B', state.gateBStatus === 'OPEN' ? '#00d27a' : '#ff3b30');
    drawGateNode(ctx, cx, cy - 120, 'Gate C', '#00d27a');
    drawGateNode(ctx, cx, cy + 120, 'Gate G', '#00d27a');

    if (state.mapState === 'BOTTLENECK_B') {
      drawCongestedHeatmap(ctx, cx + 140, cy, 50, 'rgba(255, 184, 0, 0.45)');
    } else if (state.mapState === 'EMERGENCY_B') {
      const pulseSize = 40 + Math.sin(Date.now() / 200) * 10;
      drawCongestedHeatmap(ctx, cx + 95, cy + 10, pulseSize, 'rgba(255, 59, 48, 0.55)');
      drawEvacArrow(ctx, cx + 80, cy, cx - 60, cy - 40);
      drawEvacArrow(ctx, cx + 80, cy, cx - 100, cy);
    } else if (state.mapState === 'PATH_TICKET') {
      ctx.strokeStyle = '#00d27a';
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy + 120);
      ctx.lineTo(cx, cy + 90);
      ctx.lineTo(cx + 60, cy + 50);
      ctx.stroke();

      ctx.fillStyle = '#00d27a';
      ctx.beginPath();
      ctx.arc(cx + 60, cy + 50, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (state.mapState === 'PATH_ACCESS') {
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cy + 120);
      ctx.lineTo(cx - 90, cy + 30);
      ctx.lineTo(cx - 50, cy - 40);
      ctx.stroke();

      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(cx - 50, cy - 40, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMapNode(ctx, x, y, color, label) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '8px Outfit';
    ctx.fillStyle = state.theme === 'dark' ? '#94a3b8' : '#475569';
    ctx.fillText(label, x, y - 8);
  }

  function drawGateNode(ctx, x, y, label, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x - 15, y - 8, 30, 16);
    ctx.font = '700 8px Space Grotesk';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 3);
  }

  function drawCongestedHeatmap(ctx, x, y, radius, color) {
    const gradient = ctx.createRadialGradient(x, y, 5, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(0.5, color.replace('0.45', '0.2').replace('0.55', '0.3'));
    gradient.addColorStop(1, 'rgba(0,0,0,0)');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawEvacArrow(ctx, fromx, fromy, tox, toy) {
    const headlen = 10;
    const dx = tox - fromx;
    const dy = toy - fromy;
    const angle = Math.atan2(dy, dx);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fromx, fromy);
    ctx.lineTo(tox, toy);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(tox, toy);
    ctx.lineTo(tox - headlen * Math.cos(angle - Math.PI / 6), toy - headlen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(tox - headlen * Math.cos(angle + Math.PI / 6), toy - headlen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }

  // requestAnimationFrame render loop structure
  function triggerEvacLoop() {
    if (state.mapState === 'EMERGENCY_B') {
      drawStadiumMap();
      animFrameId = requestAnimationFrame(triggerEvacLoop);
    } else {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
  }

  function startEmergencyAnimation() {
    if (!animFrameId) {
      animFrameId = requestAnimationFrame(triggerEvacLoop);
    }
  }

  // --- API and Simulators Handler ---
  function initSimulators() {
    if (!DOM.quickConcessionSurge) return;
    DOM.quickConcessionSurge.addEventListener('click', async () => {
      state.mapState = 'BOTTLENECK_B';
      if (DOM.gateBFill) {
        DOM.gateBFill.style.width = '95%';
        DOM.gateBFill.textContent = '95%';
        DOM.gateBFill.classList.add('fill-amber');
      }
      drawStadiumMap();

      logAgent(
        'CROWD_AGENT',
        'Alert: Turnstile sensor data flags traffic overload at Gate B. Queue wait exceeds 12 minutes.',
        'crowd'
      );

      try {
        const res = await fetch(`${API_BASE}/crowd/routes?zone=ZoneB`);
        const data = await res.json();
        if (data.success) {
          logAgent('ORCHESTRATOR', `Detour recommendation loaded: ${data.recommended_routes.join(', ')}`, 'orchestrator');
        }
      } catch (e) {
        logAgent(
          'ORCHESTRATOR',
          'Re-routing instructions generated. Volunteer dispatch requested for Gate B redirection.',
          'orchestrator'
        );
      }

      addVolunteerTask(
        'Crowd Redirection - Gate B',
        'Gate B has hit critical threshold. Position yourself at Gate A to guide incoming fans.',
        'HIGH'
      );
      addSecurityAlert('Gate B Crowding', 'Gate B throughput slowed. Turnstile B3 failing.', 'danger');
    });

    DOM.quickEmergencyTrigger.addEventListener('click', () => {
      triggerEmergencyScenario('Fire Incident', 'Zone B', 'Smoke detected in Concourse B Electrical Room.');
    });

    DOM.quickTransitDelay.addEventListener('click', () => {
      logAgent(
        'TRANSIT_AGENT',
        'Warning: Subway Line 1 reports power surge delay. Egress wait expected to surge by 15 mins.',
        'volunteer'
      );
      logAgent(
        'ORCHESTRATOR',
        'Recalculating post-match egress pacing. Notifying Gate A, B, and G to slow down fan outflows.',
        'orchestrator'
      );
      addTransitLog('10:50 PM', 'Subway Line 1 reports power line fault. 15m delay expected.', 'warning');
    });
  }

  function triggerEmergencyScenario(type, zone, details) {
    if (DOM.incidentType) DOM.incidentType.value = type;
    if (DOM.incidentZone) DOM.incidentZone.value = zone;
    if (DOM.incidentDetails) DOM.incidentDetails.value = details;

    if (DOM.submitIncidentBtn) {
      DOM.submitIncidentBtn.click();
    }
  }

  // --- Ticket OCR Scanner Simulator ---
  function initTicketOCR() {
    if (!DOM.ticketUploadArea) return;
    DOM.ticketUploadArea.addEventListener('click', async () => {
      logAgent('ORCHESTRATOR', 'Scanning ticket payload using Vision AI OCR extraction...', 'orchestrator');

      try {
        const res = await fetch(`${API_BASE}/tickets/ocr`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ticket: 'raw_bytes_stream' })
        });
        const data = await res.json();

        if (data.success) {
          if (DOM.parsedTicketCard) {
            DOM.parsedTicketCard.style.display = 'block';
          }
          state.ticketParsed = true;
          state.mapState = 'PATH_TICKET';
          drawStadiumMap();

          logAgent(
            'CROWD_AGENT',
            `OCR Results: Match - ${data.ticket.match}, Gate - ${data.ticket.gate}, Seat - ${data.ticket.seat}`,
            'crowd'
          );

          const responseStr = `Ticket verified. Welcome to the World Cup! Please enter via ${data.ticket.gate}, and proceed straight to ${data.ticket.seat}.`;
          speakText(responseStr);
          if (DOM.fanVoiceResponse) {
            DOM.fanVoiceResponse.innerHTML = `<p><strong>AI Assistant:</strong> Verified! Enter via <strong>${escapeHTML(
              data.ticket.gate
            )}</strong> and proceed to <strong>${escapeHTML(
              data.ticket.seat
            )}</strong>. Avoid Gate B concession path due to current crowd delays.</p>`;
          }
        }
      } catch (e) {
        setTimeout(() => {
          if (DOM.parsedTicketCard) {
            DOM.parsedTicketCard.style.display = 'block';
          }
          state.ticketParsed = true;
          state.mapState = 'PATH_TICKET';
          drawStadiumMap();

          logAgent('CROWD_AGENT', 'OCR Results: Match - ARG vs CAN, Gate - Gate G, Seat - Sec 104 Row K.', 'crowd');
          logAgent(
            'ORCHESTRATOR',
            'Generating customized match-day route. Custom path highlighted in emerald on the map.',
            'orchestrator'
          );

          speakText('Ticket verified. Welcome to the World Cup! Please enter via Gate G, and proceed straight to Section 104.');
          if (DOM.fanVoiceResponse) {
            DOM.fanVoiceResponse.innerHTML = '<p><strong>AI Assistant:</strong> Verified! Enter via <strong>Gate G</strong> and proceed to <strong>Section 104</strong>. Avoid Gate B concession path due to current crowd delays.</p>';
          }
        }, 1200);
      }
    });
  }

  // --- Translations & Speech Assist ---
  function initTranslations() {
    if (!DOM.fanSubmitChat) return;
    DOM.fanSubmitChat.addEventListener('click', handleFanQuery);
    DOM.fanChatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleFanQuery();
    });

    DOM.fanVoiceBtn.addEventListener('click', () => {
      DOM.fanChatInput.value = 'Where is the wheelchair elevator?';
      logAgent('ORCHESTRATOR', 'Speech-to-Text captured: "Where is the wheelchair elevator?"', 'orchestrator');
      handleFanQuery();
    });
  }

  async function handleFanQuery() {
    const text = DOM.fanChatInput.value.trim();
    if (!text) return;

    const lang = DOM.fanLangSelect.value;
    logAgent('ORCHESTRATOR', `Processing fan query: "${text}" in [${lang.toUpperCase()}]`, 'orchestrator');

    let RAGResponseText = '';

    try {
      const res = await fetch(`${API_BASE}/agents/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          model: state.adminModel,
          temperature: state.agentTemperature,
          threshold: state.vectorThreshold,
          targetLang: lang
        })
      });
      const data = await res.json();
      if (data.success) {
        RAGResponseText = data.response;
        if (text.toLowerCase().includes('elevator') || text.toLowerCase().includes('wheelchair')) {
          state.mapState = 'PATH_ACCESS';
          drawStadiumMap();
        }
      } else {
        RAGResponseText = data.error || 'Request blocked by safety filters.';
      }
    } catch (e) {
      if (text.toLowerCase().includes('elevator') || text.toLowerCase().includes('wheelchair')) {
        RAGResponseText =
          lang === 'es'
            ? 'El ascensor más cercano está a 20 metros a la izquierda de la puerta G. Se ha trazado la ruta de acceso.'
            : 'The nearest wheelchair elevator is located 20 meters left of Gate G. Accessible route has been mapped.';
        state.mapState = 'PATH_ACCESS';
        drawStadiumMap();
      } else {
        RAGResponseText =
          lang === 'es'
            ? 'Bienvenido al estadio. La puerta G está abierta actualmente para un ingreso rápido.'
            : 'Welcome to the stadium. Gate G is currently open with minimal delays.';
      }
    }

    if (DOM.fanVoiceResponse) {
      DOM.fanVoiceResponse.innerHTML = `<p><strong>AI Assistant [${escapeHTML(
        lang.toUpperCase()
      )}]:</strong> ${escapeHTML(RAGResponseText)}</p>`;
    }
    speakText(RAGResponseText, lang);
    logAgent('TRANSLATION_AGENT', `Translated and synthesized voice response in [${lang.toUpperCase()}]`, 'volunteer');
  }

  function speakText(text, lang = 'en') {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      window.speechSynthesis.speak(utterance);
    }
  }

  // --- Volunteer handbook manual RAG ---
  function initVolunteerPortal() {
    if (!DOM.volunteerRAGSubmit) return;
    DOM.volunteerRAGSubmit.addEventListener('click', async () => {
      const query = DOM.volunteerRAGInput.value.trim();
      if (!query) return;

      logAgent('VOLUNTEER_AGENT', `Querying operations manual vector DB for: "${query}"`, 'volunteer');
      state.queryCount++;
      if (DOM.queryCounter) DOM.queryCounter.textContent = state.queryCount;

      try {
        const res = await fetch(`${API_BASE}/agents/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: query,
            model: state.adminModel,
            temperature: state.agentTemperature,
            threshold: state.vectorThreshold
          })
        });
        const data = await res.json();
        if (data.success) {
          DOM.volunteerRAGResponse.innerHTML = `<p><strong>Vector Search Result:</strong> ${escapeHTML(
            data.response
          )}</p>`;
          logAgent('VOLUNTEER_AGENT', 'RAG search answer retrieved successfully.', 'volunteer');
        } else {
          DOM.volunteerRAGResponse.innerHTML = `<p class="text-red"><strong>Security Warning:</strong> ${escapeHTML(
            data.error
          )}</p>`;
        }
      } catch (e) {
        setTimeout(() => {
          const volunteerDB = [
            {
              q: 'scanner',
              a: 'Policy: If a ticket scanner is non-responsive, recycle the power toggle on the side. If it fails, log out and report to Elena at Gate G for backup scanners.'
            },
            {
              q: 'fire',
              a: 'Policy: In a fire emergency, guide fans immediately away from smoke to the nearest clear fire exit. Do not use elevators. Sound the nearby alarm.'
            },
            {
              q: 'vip',
              a: 'Policy: VIP credentials must be scanned via OCR. If the scan returns yellow validation, guide the guest to the hospitality desk at Level 2.'
            }
          ];
          const lowercaseQ = query.toLowerCase();
          const match = volunteerDB.find((item) => lowercaseQ.includes(item.q));
          const answer = match ? match.a : 'No direct policy match found. Contact Shift Captain Elena immediately.';
          DOM.volunteerRAGResponse.innerHTML = `<p><strong>Vector Search Result:</strong> ${escapeHTML(answer)}</p>`;
          logAgent('VOLUNTEER_AGENT', 'RAG search answer retrieved successfully.', 'volunteer');
        }, 600);
      }
    });
  }

  function addVolunteerTask(title, description, priority) {
    if (!DOM.volunteerTasksContainer) return;
    const container = DOM.volunteerTasksContainer;
    const task = document.createElement('div');
    task.className = `task-item priority-${priority.toLowerCase()}`;
    task.setAttribute('tabindex', '0');
    task.innerHTML = `
            <div class="task-meta">
                <span class="task-badge" style="background: rgba(255, 59, 48, 0.15); color: #ff3b30;">${escapeHTML(
                  priority
                )}</span>
                <span class="task-time">Just Now</span>
            </div>
            <h4>${escapeHTML(title)}</h4>
            <p>${escapeHTML(description)}</p>
            <button class="btn-task-complete" aria-label="Mark task complete" onclick="this.parentNode.remove()"><i class="fa-solid fa-check" aria-hidden="true"></i> Mark Complete</button>
        `;
    container.insertBefore(task, container.firstChild);
  }

  // --- Organizer panel tools ---
  function initOrganizerPanel() {
    if (!DOM.generateReportBtn) return;
    DOM.generateReportBtn.addEventListener('click', () => {
      logAgent('ANALYTICS_AGENT', 'Generating operational summary report...', 'volunteer');

      setTimeout(() => {
        DOM.matchDayReportBox.innerHTML = `
                    <h4>FIFA Aura Match-Day Briefing Report</h4>
                    <p><strong>System Score:</strong> 96% Operational health</p>
                    <p><strong>Sustainability Highlights:</strong> Energy saving mode active in Zone A concourse. Carbon offset target tracking green.</p>
                    <p><strong>Crowd & Security Summary:</strong> All entry gates operated stable throughput. Short surge at Gate B was resolved within 4 minutes by dispatching auxiliary helpers.</p>
                `;
        logAgent('ANALYTICS_AGENT', 'Report completed. Saved to Vector DB.', 'volunteer');
      }, 1000);
    });
  }

  function addTransitLog(time, text, status) {
    if (!DOM.transitLogContainer) return;
    const item = document.createElement('div');
    item.className = `transit-log-item status-${status}`;
    item.setAttribute('tabindex', '0');
    item.innerHTML = `
            <span class="transit-time">${escapeHTML(time)}</span>
            <p>${escapeHTML(text)}</p>
        `;
    DOM.transitLogContainer.insertBefore(item, DOM.transitLogContainer.firstChild);
  }

  // --- Security alerts ---
  function addSecurityAlert(title, message, category) {
    if (!DOM.securityAlertsContainer) return;
    const container = DOM.securityAlertsContainer;
    const alert = document.createElement('div');
    alert.className = `security-alert-item alert-${category}`;
    alert.setAttribute('tabindex', '0');
    alert.innerHTML = `
            <i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
            <div>
                <h4>${escapeHTML(title)}</h4>
                <p>${escapeHTML(message)}</p>
            </div>
        `;
    container.insertBefore(alert, container.firstChild);
  }

  // --- Emergency settings ---
  function initEmergencySettings() {
    if (!DOM.submitIncidentBtn) return;
    DOM.submitIncidentBtn.addEventListener('click', async () => {
      const type = DOM.incidentType.value;
      const zone = DOM.incidentZone.value;
      const details = DOM.incidentDetails.value || 'Emergency assistance triggered.';

      state.mapState = 'EMERGENCY_B';
      drawStadiumMap();
      startEmergencyAnimation();
      playEmergencyBeep();

      logAgent('EMERGENCY_AGENT', `CRITICAL INCIDENT registered: ${type} in ${zone}. Details: ${details}`, 'emergency');
      logAgent(
        'ORCHESTRATOR',
        `Orchestrating responder dispatch routes for ${zone}. Evacuation directives generated.`,
        'orchestrator'
      );

      try {
        const res = await fetch(`${API_BASE}/incidents/report`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category: type, zone: zone, description: details })
        });
        const data = await res.json();
        if (data.success) {
          DOM.emergencySOPBox.innerHTML = `
                        <h4 class="text-red"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Active Incident SOP: ${escapeHTML(
                          data.category
                        )} in ${escapeHTML(data.zone)}</h4>
                        <div style="margin-top: 10px; font-size: 13px; line-height: 1.6;">
                            ${escapeHTML(data.ai_sop)}
                        </div>
                    `;
        } else {
          DOM.emergencySOPBox.innerHTML = `<p class="text-red">Request failed validation: ${escapeHTML(data.error)}</p>`;
        }
      } catch (e) {
        DOM.emergencySOPBox.innerHTML = `
                    <h4 class="text-red"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Active Incident SOP: ${escapeHTML(
                      type
                    )} in ${escapeHTML(zone)}</h4>
                    <ol style="margin-left: 15px; display: flex; flex-direction: column; gap: 8px; margin-top: 10px;">
                        <li><strong>Isolate Zone:</strong> Evacuate ${escapeHTML(zone)} (East Concourse) immediately.</li>
                        <li><strong>Re-route Fans:</strong> Digital boards at ${escapeHTML(
                          zone
                        )} changed to evac mode pointing left/up toward Gate A.</li>
                        <li><strong>Dispatch Medical:</strong> First responders route via Tunnel 4.</li>
                        <li><strong>Volunteer Alert:</strong> Dispatched 12 volunteers to assist Gate B barrier setups.</li>
                    </ol>
                `;
      }

      addSecurityAlert(`CRITICAL: ${type}`, `${details} in ${zone}. Evacuation Active.`, 'danger');
      addVolunteerTask(
        `EMERGENCY: Evacuate ${zone}`,
        `Direct fans in ${zone} towards Gate A immediately. Avoid elevators.`,
        'CRITICAL'
      );

      switchTab('emergency-view');
    });
  }

  function playEmergencyBeep() {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);

      oscillator.start();
      setTimeout(() => {
        oscillator.frequency.setValueAtTime(660, audioCtx.currentTime);
      }, 200);

      oscillator.stop(audioCtx.currentTime + 0.4);
    } catch (e) {
      // Audio context blocked
    }
  }

  // --- Accessibility settings ---
  function initAccessibility() {
    if (!DOM.generateAccessibilityRoute) return;
    DOM.generateAccessibilityRoute.addEventListener('click', () => {
      state.mapState = 'PATH_ACCESS';
      drawStadiumMap();

      const wheelchair = DOM.prefWheelchair.checked;
      const sensory = DOM.prefSensory.checked;
      const visual = DOM.prefVisual.checked;

      logAgent(
        'ACCESSIBILITY_AGENT',
        `Calculating inclusive route. Profiles: Wheelchair=${wheelchair}, Sensory=${sensory}, Visual=${visual}`,
        'access'
      );

      let instructions = '<strong>AI Accessibility Route Map:</strong><br>';
      if (wheelchair) {
        instructions +=
          'Proceed past Gate G towards Concourse elevator A. Take Elevator A to Level 2. Ramp path is illuminated in purple.<br>';
      }
      if (sensory) {
        instructions +=
          'Quiet corridor path selected. Avoiding Gate B corridor due to high sound decibel counts (92dB).<br>';
      }
      if (visual) {
        instructions += 'High contrast signage active. Audio feedback is ready for tap assistance.<br>';
      }

      DOM.accessibilityOutputBox.innerHTML = `<p>${instructions}</p>`;
      logAgent('ORCHESTRATOR', 'Accessibility parameters updated. Path layout sent to user app.', 'orchestrator');
      speakText('Accessible path generated. Use Elevator A to level 2. Ramps are illuminated in purple.');
    });
  }

  // --- Admin Panel Settings ---
  function initAdminSettings() {
    if (!DOM.adminModelSelect) return;
    DOM.adminModelSelect.addEventListener('change', (e) => {
      state.adminModel = e.target.value;
      logAgent('SYSTEM', `Model updated to: ${state.adminModel}`, 'system');
    });

    DOM.tempSlider.addEventListener('input', (e) => {
      state.agentTemperature = e.target.value;
      DOM.tempVal.textContent = state.agentTemperature;
      DOM.tempSlider.setAttribute('aria-valuenow', state.agentTemperature);
    });

    DOM.tempSlider.addEventListener('change', () => {
      logAgent('SYSTEM', `Agent temperature threshold set to ${state.agentTemperature}`, 'system');
    });

    DOM.threshSlider.addEventListener('input', (e) => {
      state.vectorThreshold = e.target.value;
      DOM.threshVal.textContent = state.vectorThreshold;
      DOM.threshSlider.setAttribute('aria-valuenow', state.vectorThreshold);
    });

    DOM.threshSlider.addEventListener('change', () => {
      logAgent('SYSTEM', `Vector search threshold set to ${state.vectorThreshold}`, 'system');
    });
  }
})();
