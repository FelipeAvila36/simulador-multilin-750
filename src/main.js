/**
 * Controlador Principal de la Aplicación
 * Simulador de Protecciones GE Multilin 750/760
 */

import { calculateProtectionSettings, generateTCCCurvePoints } from './protectionCalc.js';
import { renderMagnitudeBarChart, renderTCCChart } from './tccChart.js';
import { SingleLineDiagram } from './sldDiagram.js';
import { generateEnerVistaTableHTML, printEngineeringReport } from './reportExporter.js';

// Estado global de la aplicación
const state = {
  icc_max: 4500,
  ct_primary: 1000,
  ct_secondary: 5,
  k_margin: 1.20,
  ansi50_delay: 0.00,
  ansi50_phases: '3',
  ansi51_curve: 'ansi_very_inverse',
  ansi51_pickup_mult: 1.20,
  ansi51_time_dial: 1.50,
  activeTab: 'tab-bars'
};

let sldInstance = null;
let currentCalcResult = null;

// Inicialización al cargar el DOM
document.addEventListener('DOMContentLoaded', () => {
  initDOMReferences();
  initSLD();
  bindEventListeners();
  updateCalculationsAndUI();
});

function initSLD() {
  sldInstance = new SingleLineDiagram('sld-container');
}

function initDOMReferences() {
  // Inicializar valores de inputs en el DOM
  document.getElementById('slider-icc').value = state.icc_max;
  document.getElementById('input-icc').value = state.icc_max;
  document.getElementById('select-tc').value = state.ct_primary;
  document.getElementById('select-tc-sec').value = state.ct_secondary;
  document.getElementById('slider-k-margin').value = state.k_margin;
  document.getElementById('input-k-margin').value = state.k_margin;
  document.getElementById('input-50-delay').value = state.ansi50_delay;
  document.getElementById('select-50-phases').value = state.ansi50_phases;
  document.getElementById('select-51-curve').value = state.ansi51_curve;
  document.getElementById('input-51-pickup').value = state.ansi51_pickup_mult;
  document.getElementById('input-51-td').value = state.ansi51_time_dial;
}

function bindEventListeners() {
  // Sincronización Icc
  const sliderIcc = document.getElementById('slider-icc');
  const inputIcc = document.getElementById('input-icc');
  sliderIcc.addEventListener('input', (e) => {
    state.icc_max = parseFloat(e.target.value);
    inputIcc.value = state.icc_max;
    updateCalculationsAndUI();
  });
  inputIcc.addEventListener('input', (e) => {
    state.icc_max = parseFloat(e.target.value) || 0;
    sliderIcc.value = state.icc_max;
    updateCalculationsAndUI();
  });

  // TC Primario y Secundario
  document.getElementById('select-tc').addEventListener('change', (e) => {
    state.ct_primary = parseFloat(e.target.value);
    updateCalculationsAndUI();
  });
  document.getElementById('select-tc-sec').addEventListener('change', (e) => {
    state.ct_secondary = parseFloat(e.target.value);
    updateCalculationsAndUI();
  });

  // Margen K
  const sliderK = document.getElementById('slider-k-margin');
  const inputK = document.getElementById('input-k-margin');
  sliderK.addEventListener('input', (e) => {
    state.k_margin = parseFloat(e.target.value);
    inputK.value = state.k_margin.toFixed(2);
    updateCalculationsAndUI();
  });
  inputK.addEventListener('input', (e) => {
    state.k_margin = parseFloat(e.target.value) || 1.0;
    sliderK.value = state.k_margin;
    updateCalculationsAndUI();
  });

  // Parámetros ANSI 50
  document.getElementById('input-50-delay').addEventListener('input', (e) => {
    state.ansi50_delay = parseFloat(e.target.value) || 0.0;
    updateCalculationsAndUI();
  });
  document.getElementById('select-50-phases').addEventListener('change', (e) => {
    state.ansi50_phases = e.target.value;
    updateCalculationsAndUI();
  });

  // Parámetros ANSI 51
  document.getElementById('select-51-curve').addEventListener('change', (e) => {
    state.ansi51_curve = e.target.value;
    updateCalculationsAndUI();
  });
  document.getElementById('input-51-pickup').addEventListener('input', (e) => {
    state.ansi51_pickup_mult = parseFloat(e.target.value) || 0.1;
    updateCalculationsAndUI();
  });
  document.getElementById('input-51-td').addEventListener('input', (e) => {
    state.ansi51_time_dial = parseFloat(e.target.value) || 0.1;
    updateCalculationsAndUI();
  });

  // Pestañas
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const tabId = btn.getAttribute('data-tab');
      document.getElementById(tabId).classList.add('active');
      state.activeTab = tabId;

      // Re-renderizar gráficos si la pestaña activa lo requiere
      if (tabId === 'tab-bars' && currentCalcResult) {
        renderMagnitudeBarChart('canvas-magnitude-bar', currentCalcResult);
      } else if (tabId === 'tab-tcc' && currentCalcResult) {
        const tccData = generateTCCCurvePoints(currentCalcResult);
        renderTCCChart('canvas-tcc-curve', tccData, currentCalcResult);
      }
    });
  });

  // Presets Rápidos
  document.getElementById('preset-doc').addEventListener('click', () => {
    applyPreset({ icc_max: 4500, ct_primary: 1000, k_margin: 1.20, ansi51_curve: 'ansi_very_inverse' });
  });
  document.getElementById('preset-industrial').addEventListener('click', () => {
    applyPreset({ icc_max: 2500, ct_primary: 600, k_margin: 1.20, ansi51_curve: 'ansi_extremely_inverse' });
  });
  document.getElementById('preset-severe').addEventListener('click', () => {
    applyPreset({ icc_max: 12000, ct_primary: 2000, k_margin: 1.25, ansi51_curve: 'ansi_very_inverse' });
  });

  // Exportar Reporte
  document.getElementById('btn-export-report').addEventListener('click', () => {
    if (currentCalcResult) {
      printEngineeringReport(currentCalcResult);
    }
  });
}

function applyPreset(preset) {
  Object.assign(state, preset);
  initDOMReferences();
  updateCalculationsAndUI();
}

function updateCalculationsAndUI() {
  // 1. Ejecutar motor de cálculo
  currentCalcResult = calculateProtectionSettings(state);
  const { ansi50, ansi51, inputs, system_analysis } = currentCalcResult;

  // 2. Actualizar Badges de valores
  document.getElementById('val-badge-icc').textContent = `${inputs.icc_max.toLocaleString('es-ES')} A`;
  document.getElementById('val-badge-tc').textContent = `${inputs.ct_primary} A`;
  document.getElementById('val-badge-k').textContent = inputs.k_margin.toFixed(2);

  // 3. Actualizar KPIs
  document.getElementById('kpi-i-arranque').innerHTML = `${ansi50.pickup_primary_A.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} <span class="kpi-unit">A</span>`;
  document.getElementById('kpi-sub-arranque').textContent = `Iarranque = ${inputs.k_margin.toFixed(2)} × ${inputs.icc_max} A`;

  const kpiMultilin = document.getElementById('kpi-multilin-setting');
  kpiMultilin.innerHTML = `${ansi50.pickup_multilin_xCT.toFixed(2)} <span class="kpi-unit">× CT</span>`;

  const kpiCardMultilin = document.getElementById('kpi-card-multilin');
  if (!ansi50.valid) {
    kpiCardMultilin.className = 'kpi-card kpi-danger';
  } else if (ansi50.warnings.length > 0) {
    kpiCardMultilin.className = 'kpi-card kpi-warning';
  } else {
    kpiCardMultilin.className = 'kpi-card kpi-success';
  }

  // KPI Tiempo de disparo
  const tripTimeStr = system_analysis.effective_trip_time_sec < 1.0
    ? `${system_analysis.effective_trip_time_ms.toFixed(1)} <span class="kpi-unit">ms</span>`
    : `${system_analysis.effective_trip_time_sec.toFixed(3)} <span class="kpi-unit">s</span>`;
  document.getElementById('kpi-trip-time').innerHTML = tripTimeStr;
  document.getElementById('kpi-sub-function').textContent = `Operación por ${system_analysis.primary_operating_function}`;

  // KPI 51
  document.getElementById('kpi-51-arranque').innerHTML = `${ansi51.pickup_primary_A.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} <span class="kpi-unit">A</span>`;
  document.getElementById('kpi-sub-51').textContent = `${ansi51.pickup_multilin_xCT.toFixed(2)} × CT (${ansi51.curve_name})`;

  // 4. Actualizar Banner de Alertas
  const alertContainer = document.getElementById('alert-container');
  alertContainer.innerHTML = '';

  if (ansi50.errors.length > 0) {
    ansi50.errors.forEach(err => {
      alertContainer.innerHTML += `
        <div class="alert-banner alert-danger">
          <span style="font-size: 18px;">⚠️</span>
          <div>
            <strong>LÍMITE MULTILIN EXCEDIDO:</strong> ${err.message}
            <div style="margin-top: 4px; font-weight: 500;">💡 Recomendación: ${err.recommendation}</div>
          </div>
        </div>
      `;
    });
  } else if (ansi50.warnings.length > 0) {
    ansi50.warnings.forEach(warn => {
      alertContainer.innerHTML += `
        <div class="alert-banner alert-warning">
          <span style="font-size: 18px;">⚠️</span>
          <div>
            <strong>ADVERTENCIA TÉCNICA:</strong> ${warn.message}
          </div>
        </div>
      `;
    });
  }

  // 5. Actualizar Gráficos
  renderMagnitudeBarChart('canvas-magnitude-bar', currentCalcResult);

  const tccData = generateTCCCurvePoints(currentCalcResult);
  renderTCCChart('canvas-tcc-curve', tccData, currentCalcResult);

  // 6. Actualizar Diagrama Unifilar
  if (sldInstance) {
    sldInstance.updateData(currentCalcResult);
  }

  // 7. Actualizar Tabla EnerVista 750
  const enervistaContainer = document.getElementById('enervista-table-container');
  if (enervistaContainer) {
    enervistaContainer.innerHTML = generateEnerVistaTableHTML(currentCalcResult);
    
    // Botón copiar
    const btnCopy = document.getElementById('btn-copy-settings');
    if (btnCopy) {
      btnCopy.addEventListener('click', () => {
        const textToCopy = `GE Multilin 750/760 - Ajustes Calculados:\nTC: ${inputs.ct_primary}/${inputs.ct_secondary} A\nANSI 50P Pickup: ${ansi50.pickup_multilin_xCT.toFixed(2)} x CT (${ansi50.pickup_primary_A.toFixed(1)} A)\nANSI 50P Delay: ${ansi50.delay_sec.toFixed(2)} s\nANSI 51P Pickup: ${ansi51.pickup_multilin_xCT.toFixed(2)} x CT\nANSI 51P Curva: ${ansi51.curve_name} (TD=${ansi51.time_dial.toFixed(2)})`;
        navigator.clipboard.writeText(textToCopy).then(() => {
          btnCopy.textContent = '✅ ¡Copiado!';
          setTimeout(() => { btnCopy.textContent = '📋 Copiar Ajustes'; }, 2000);
        });
      });
    }
  }
}
