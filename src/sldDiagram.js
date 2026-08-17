/**
 * Módulo de Diagrama Unifilar Interactivo (SLD - Single Line Diagram)
 * Representación esquemática del sistema eléctrico de potencia y simulación de disparo.
 */

export class SingleLineDiagram {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.breakerState = 'CLOSED'; // 'CLOSED' | 'OPEN' | 'TRIPPING'
    this.isFaultSimulating = false;
    this.currentData = null;
    this.initSVG();
  }

  initSVG() {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="sld-wrapper">
        <div class="sld-toolbar">
          <div class="sld-status-badge" id="sld-breaker-status">
            <span class="status-indicator closed"></span>
            <span class="status-label">Interruptor 52: CERRADO</span>
          </div>
          <div class="sld-controls">
            <button id="btn-simulate-fault" class="btn-sld-action">
              <span class="icon">⚡</span> Simular Falla
            </button>
            <button id="btn-reset-breaker" class="btn-sld-action secondary">
              <span class="icon">🔄</span> Reenganchar (Cerrar)
            </button>
          </div>
        </div>

        <div class="sld-canvas-container">
          <svg id="sld-svg" viewBox="0 0 800 320" width="100%" height="100%">
            <defs>
              <linearGradient id="busGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#3b82f6" />
                <stop offset="100%" stop-color="#1d4ed8" />
              </linearGradient>
              <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
              <filter id="faultGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="6" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <!-- Grid de fondo sutil -->
            <pattern id="sldGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148, 163, 184, 0.05)" stroke-width="1" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#sldGrid)" />

            <!-- BARRA DE SUBESTACIÓN (Busbar) -->
            <rect x="40" y="30" width="12" height="240" rx="3" fill="url(#busGrad)" />
            <text x="46" y="285" fill="#94a3b8" font-size="12" font-weight="bold" text-anchor="middle">Barra 13.8 kV</text>

            <!-- LÍNEA DE ALIMENTADOR PRINCIPAL -->
            <!-- Tramo 1: Barra a Interruptor -->
            <line x1="52" y1="150" x2="170" y2="150" stroke="#38bdf8" stroke-width="4" id="line-sec-1" />

            <!-- INTERRUPTOR DE POTENCIA (52) -->
            <g id="sld-breaker-group" transform="translate(170, 120)">
              <rect x="0" y="0" width="60" height="60" rx="6" fill="#1e293b" stroke="#475569" stroke-width="2" />
              <text x="30" y="-8" fill="#cbd5e1" font-size="12" font-weight="bold" text-anchor="middle">52</text>
              <!-- Contactos del interruptor -->
              <circle cx="12" cy="30" r="4" fill="#38bdf8" />
              <circle cx="48" cy="30" r="4" fill="#38bdf8" />
              <!-- Cuchilla de contacto móvil -->
              <line id="breaker-contact" x1="12" y1="30" x2="48" y2="30" stroke="#22c55e" stroke-width="4" stroke-linecap="round" />
            </g>

            <!-- Tramo 2: Interruptor a TC -->
            <line x1="230" y1="150" x2="340" y2="150" stroke="#38bdf8" stroke-width="4" id="line-sec-2" />

            <!-- TRANSFORMADOR DE CORRIENTE (TC) -->
            <g id="sld-ct-group" transform="translate(340, 150)">
              <!-- Círculo de toroide/bobina -->
              <circle cx="20" cy="0" r="16" fill="none" stroke="#f59e0b" stroke-width="3" />
              <line x1="0" y1="0" x2="40" y2="0" stroke="#38bdf8" stroke-width="4" />
              <text x="20" y="-24" fill="#fbbf24" font-size="11" font-weight="bold" text-anchor="middle" id="sld-ct-label">TC 1000/5 A</text>
              
              <!-- Cable secundario hacia el relé -->
              <path d="M 20 16 L 20 65 L 140 65 L 140 100" fill="none" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4 2" />
              <text x="75" y="60" fill="#94a3b8" font-size="10" text-anchor="middle">Is = (I / RTC)</text>
            </g>

            <!-- RELÉ GE MULTILIN 750/760 -->
            <g id="sld-relay-group" transform="translate(430, 200)">
              <rect x="0" y="0" width="160" height="90" rx="8" fill="#0f172a" stroke="#0284c7" stroke-width="2" />
              <!-- Pantalla del relé -->
              <rect x="10" y="10" width="140" height="30" rx="4" fill="#022c22" stroke="#059669" stroke-width="1" />
              <text x="80" y="30" fill="#34d399" font-family="JetBrains Mono, monospace" font-size="11" font-weight="bold" text-anchor="middle" id="sld-relay-screen">MULTILIN 750: NORMAL</text>
              <text x="80" y="60" fill="#94a3b8" font-size="11" text-anchor="middle">Funciones: 50P / 51P</text>
              <circle cx="25" cy="74" r="5" fill="#22c55e" id="sld-relay-led" />
              <text x="36" y="77" fill="#64748b" font-size="9">TRIP LED</text>

              <!-- Señal de disparo de salida hacia el solenoide del interruptor 52 -->
              <path id="trip-signal-wire" d="M 0 45 L -230 45 L -230 -20" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="3 3" />
              <text x="-120" y="40" fill="#64748b" font-size="10" id="sld-trip-wire-label">Disparo Bobina 52</text>
            </g>

            <!-- Tramo 3: TC hacia Línea del Alimentador -->
            <line x1="380" y1="150" x2="620" y2="150" stroke="#38bdf8" stroke-width="4" id="line-sec-3" />

            <!-- CARGA O ZONA PROTEGIDA -->
            <g id="sld-load-group" transform="translate(620, 120)">
              <polygon points="0,30 35,0 35,60" fill="#1e293b" stroke="#38bdf8" stroke-width="2" />
              <text x="50" y="35" fill="#94a3b8" font-size="12" font-weight="bold">Alimentador / Carga</text>
            </g>

            <!-- ELEMENTO DE FALLA (Icc) -->
            <g id="sld-fault-group" transform="translate(520, 150)" style="cursor: pointer;">
              <line x1="0" y1="0" x2="0" y2="70" stroke="#ef4444" stroke-width="3" stroke-dasharray="3 2" />
              <!-- Símbolo de tierra / falla -->
              <line x1="-15" y1="70" x2="15" y2="70" stroke="#ef4444" stroke-width="2" />
              <line x1="-10" y1="75" x2="10" y2="75" stroke="#ef4444" stroke-width="2" />
              <line x1="-5" y1="80" x2="5" y2="80" stroke="#ef4444" stroke-width="2" />
              
              <!-- Rayo de cortocircuito -->
              <g id="fault-spark" opacity="0">
                <circle cx="0" cy="0" r="22" fill="rgba(239, 68, 68, 0.3)" filter="url(#faultGlow)" />
                <path d="M -6 -15 L 4 -2 L -2 2 L 6 15" stroke="#facc15" stroke-width="3" fill="none" stroke-linecap="round" />
              </g>
              <text x="0" y="-15" fill="#ef4444" font-size="12" font-weight="bold" text-anchor="middle" id="sld-fault-text">Icc = 4500 A</text>
            </g>

            <!-- FLECHAS DE FLUJO DE CORRIENTE ANIMADAS -->
            <g id="current-flow-indicators">
              <polygon id="flow-arrow-1" points="100,146 115,150 100,154" fill="#38bdf8" />
              <polygon id="flow-arrow-2" points="280,146 295,150 280,154" fill="#38bdf8" />
              <polygon id="flow-arrow-3" points="450,146 465,150 450,154" fill="#38bdf8" />
            </g>
          </svg>
        </div>

        <div class="sld-telemetry-panel" id="sld-telemetry">
          <div class="telemetry-item">
            <span class="label">Corriente Medida (Ip):</span>
            <span class="value" id="tel-measured-current">0.0 A</span>
          </div>
          <div class="telemetry-item">
            <span class="label">Corriente en Secundario (Is):</span>
            <span class="value" id="tel-sec-current">0.00 A</span>
          </div>
          <div class="telemetry-item">
            <span class="label">Múltiplo de Arranque:</span>
            <span class="value" id="tel-multiplier">0.00 × CT</span>
          </div>
          <div class="telemetry-item">
            <span class="label">Estado de Protección:</span>
            <span class="value status-good" id="tel-protection-state">Vigilancia Normal</span>
          </div>
        </div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    const btnSim = document.getElementById('btn-simulate-fault');
    const btnReset = document.getElementById('btn-reset-breaker');

    if (btnSim) {
      btnSim.addEventListener('click', () => this.simulateFaultSequence());
    }
    if (btnReset) {
      btnReset.addEventListener('click', () => this.resetBreaker());
    }
  }

  updateData(calcResult) {
    this.currentData = calcResult;
    const { inputs, ansi50, ansi51 } = calcResult;

    // Actualizar etiquetas en SVG
    const ctLabel = document.getElementById('sld-ct-label');
    if (ctLabel) ctLabel.textContent = `TC ${inputs.ct_primary}/${inputs.ct_secondary} A`;

    const faultText = document.getElementById('sld-fault-text');
    if (faultText) faultText.textContent = `Icc = ${inputs.icc_max} A`;

    const telIp = document.getElementById('tel-measured-current');
    if (telIp) telIp.textContent = `${inputs.icc_max.toLocaleString('es-ES')} A`;

    const telIs = document.getElementById('tel-sec-current');
    const secCurrent = (inputs.icc_max / inputs.ct_primary) * inputs.ct_secondary;
    if (telIs) telIs.textContent = `${secCurrent.toFixed(2)} A`;

    const telMult = document.getElementById('tel-multiplier');
    if (telMult) telMult.textContent = `${(inputs.icc_max / inputs.ct_primary).toFixed(2)} × CT`;

    const telState = document.getElementById('tel-protection-state');
    if (telState) {
      if (inputs.icc_max >= ansi50.pickup_primary_A) {
        telState.textContent = `Zona ANSI 50 (Instantáneo)`;
        telState.className = 'value status-danger';
      } else if (inputs.icc_max >= ansi51.pickup_primary_A) {
        telState.textContent = `Zona ANSI 51 (Temporizado)`;
        telState.className = 'value status-warning';
      } else {
        telState.textContent = `Vigilancia Normal (Sin disparo)`;
        telState.className = 'value status-good';
      }
    }
  }

  simulateFaultSequence() {
    if (this.isFaultSimulating || this.breakerState === 'OPEN') return;
    this.isFaultSimulating = true;

    const { inputs, ansi50, ansi51, system_analysis } = this.currentData;
    const faultSpark = document.getElementById('fault-spark');
    const relayScreen = document.getElementById('sld-relay-screen');
    const relayLed = document.getElementById('sld-relay-led');
    const tripWire = document.getElementById('trip-signal-wire');
    const contact = document.getElementById('breaker-contact');
    const statusBadge = document.getElementById('sld-breaker-status');

    // 1. Inicia Falla
    if (faultSpark) faultSpark.style.opacity = '1';
    if (relayScreen) {
      relayScreen.textContent = `FALLA DETECTADA: ${inputs.icc_max} A`;
      relayScreen.setAttribute('fill', '#facc15');
    }

    const tripDelayMs = Math.min(Math.max(system_analysis.effective_trip_time_ms, 50), 3000);

    setTimeout(() => {
      // 2. Relé emite orden de disparo
      if (relayLed) relayLed.setAttribute('fill', '#ef4444');
      if (tripWire) {
        tripWire.setAttribute('stroke', '#ef4444');
        tripWire.setAttribute('stroke-width', '3');
      }
      if (relayScreen) {
        relayScreen.textContent = `DISPARO (${system_analysis.primary_operating_function.slice(0, 7)})`;
        relayScreen.setAttribute('fill', '#ef4444');
      }

      setTimeout(() => {
        // 3. Interruptor abre físicamente
        this.breakerState = 'OPEN';
        if (contact) {
          // Abrir contacto a 45 grados
          contact.setAttribute('x2', '38');
          contact.setAttribute('y2', '8');
          contact.setAttribute('stroke', '#ef4444');
        }
        if (faultSpark) faultSpark.style.opacity = '0';
        if (tripWire) {
          tripWire.setAttribute('stroke', '#64748b');
          tripWire.setAttribute('stroke-width', '2');
        }
        if (statusBadge) {
          statusBadge.innerHTML = `
            <span class="status-indicator open"></span>
            <span class="status-label">Interruptor 52: ABIERTO (Despejado en ${(system_analysis.effective_trip_time_sec < 1 ? system_analysis.effective_trip_time_ms.toFixed(0) + ' ms' : system_analysis.effective_trip_time_sec.toFixed(3) + ' s')})</span>
          `;
        }

        // Apagar líneas de alimentación aguas abajo
        const line3 = document.getElementById('line-sec-3');
        if (line3) line3.setAttribute('stroke', '#475569');

        this.isFaultSimulating = false;
      }, 400);
    }, tripDelayMs);
  }

  resetBreaker() {
    this.breakerState = 'CLOSED';
    this.isFaultSimulating = false;

    const contact = document.getElementById('breaker-contact');
    const relayScreen = document.getElementById('sld-relay-screen');
    const relayLed = document.getElementById('sld-relay-led');
    const statusBadge = document.getElementById('sld-breaker-status');
    const line3 = document.getElementById('line-sec-3');
    const faultSpark = document.getElementById('fault-spark');

    if (contact) {
      contact.setAttribute('x2', '48');
      contact.setAttribute('y2', '30');
      contact.setAttribute('stroke', '#22c55e');
    }
    if (relayScreen) {
      relayScreen.textContent = 'MULTILIN 750: NORMAL';
      relayScreen.setAttribute('fill', '#34d399');
    }
    if (relayLed) relayLed.setAttribute('fill', '#22c55e');
    if (line3) line3.setAttribute('stroke', '#38bdf8');
    if (faultSpark) faultSpark.style.opacity = '0';

    if (statusBadge) {
      statusBadge.innerHTML = `
        <span class="status-indicator closed"></span>
        <span class="status-label">Interruptor 52: CERRADO</span>
      `;
    }
  }
}
