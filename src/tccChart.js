/**
 * Modulo de Renderizado Gráfico
 * 1. Gráfico de Comparativa de Magnitudes (Horizontal Bars)
 * 2. Curvas de Coordinación TCC en Escala Log-Log (ANSI 50/51)
 */

let barChartInstance = null;
let tccChartInstance = null;

function getChartClass() {
  if (typeof window !== 'undefined' && window.Chart) {
    return window.Chart;
  }
  console.error('Chart.js no está cargado');
  return null;
}

/**
 * Renderiza o actualiza el gráfico de barras comparativo de magnitudes
 */
export function renderMagnitudeBarChart(canvasId, calcResult) {
  const Chart = getChartClass();
  if (!Chart) return;

  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  const tc_primary = calcResult.inputs.ct_primary;
  const i_pickup = calcResult.ansi50.pickup_primary_A;
  const i_cc = calcResult.inputs.icc_max;

  const data = {
    labels: [
      'Capacidad Nominal TC (In)',
      'Umbral Disparo 50 (Pickup)',
      'Cortocircuito Máximo (Icc)'
    ],
    datasets: [{
      label: 'Corriente Primaria (A)',
      data: [tc_primary, i_pickup, i_cc],
      backgroundColor: [
        'rgba(34, 197, 94, 0.85)',   // Verde Esmeralda (Nominal)
        'rgba(245, 158, 11, 0.85)',  // Ámbar (Umbral de Disparo)
        'rgba(239, 68, 68, 0.85)'    // Rojo (Falla Icc)
      ],
      borderColor: [
        '#16a34a',
        '#d97706',
        '#dc2626'
      ],
      borderWidth: 1.5,
      borderRadius: 6
    }]
  };

  const options = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 350
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        titleColor: '#94a3b8',
        bodyColor: '#f8fafc',
        borderColor: '#334155',
        borderWidth: 1,
        callbacks: {
          label: (context) => ` ${context.raw.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} A`
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(148, 163, 184, 0.12)'
        },
        ticks: {
          color: '#94a3b8',
          font: { family: 'JetBrains Mono, monospace', size: 11 },
          callback: (value) => `${value} A`
        },
        title: {
          display: true,
          text: 'Corriente Primaria (Amperios)',
          color: '#94a3b8',
          font: { size: 12, weight: 'bold' }
        }
      },
      y: {
        grid: { display: false },
        ticks: {
          color: '#e2e8f0',
          font: { size: 12, weight: '600' }
        }
      }
    }
  };

  if (barChartInstance) {
    barChartInstance.data = data;
    barChartInstance.options = options;
    barChartInstance.update();
  } else {
    barChartInstance = new Chart(ctx, {
      type: 'bar',
      data,
      options
    });
  }
}

/**
 * Renderiza o actualiza la curva característica tiempo-corriente (TCC) en escala Log-Log
 */
export function renderTCCChart(canvasId, tccData, calcResult) {
  const Chart = getChartClass();
  if (!Chart) return;

  const ctx = document.getElementById(canvasId);
  if (!ctx) return;

  const { curve51, curveCombined, instantaneousLine, operatingPoint } = tccData;
  const { ansi50, ansi51, inputs } = calcResult;

  const datasets = [
    {
      label: `ANSI 51: ${ansi51.curve_name} (TD=${ansi51.time_dial.toFixed(2)})`,
      data: curve51,
      borderColor: '#38bdf8', // Celeste cian
      backgroundColor: 'rgba(56, 189, 248, 0.1)',
      borderWidth: 2.5,
      pointRadius: 0,
      showLine: true,
      tension: 0.1
    },
    {
      label: `ANSI 50: Corte Instantáneo (PU = ${ansi50.pickup_multilin_xCT.toFixed(2)} × CT)`,
      data: instantaneousLine,
      borderColor: '#f43f5e', // Rosa/Rojo intenso
      borderWidth: 2,
      borderDash: [6, 4],
      pointRadius: 0,
      showLine: true,
      fill: false
    },
    {
      label: `Punto de Falla Actual (Icc = ${inputs.icc_max} A, t = ${(operatingPoint.y * 1000).toFixed(0)} ms)`,
      data: [{ x: operatingPoint.x, y: operatingPoint.y }],
      borderColor: '#eab308',
      backgroundColor: '#eab308',
      pointRadius: 7,
      pointHoverRadius: 9,
      pointStyle: 'crossRot',
      showLine: false
    }
  ];

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 300
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#cbd5e1',
          font: { size: 11, weight: '500' },
          boxWidth: 14
        }
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleColor: '#94a3b8',
        bodyColor: '#f8fafc',
        borderColor: '#334155',
        borderWidth: 1,
        callbacks: {
          title: (items) => `Corriente: ${Math.round(items[0].raw.x).toLocaleString('es-ES')} A`,
          label: (item) => {
            const sec = item.raw.y;
            if (sec < 1.0) {
              return ` Tiempo de Disparo: ${(sec * 1000).toFixed(1)} ms (${sec.toFixed(4)} s)`;
            }
            return ` Tiempo de Disparo: ${sec.toFixed(3)} s`;
          }
        }
      }
    },
    scales: {
      x: {
        type: 'logarithmic',
        position: 'bottom',
        grid: {
          color: 'rgba(148, 163, 184, 0.12)'
        },
        ticks: {
          color: '#94a3b8',
          font: { family: 'JetBrains Mono, monospace', size: 11 },
          callback: function (value) {
            const log10 = Math.log10(value);
            if (Number.isInteger(log10) || [2, 5].includes(value / Math.pow(10, Math.floor(log10)))) {
              return `${value} A`;
            }
            return null;
          }
        },
        title: {
          display: true,
          text: 'Corriente Primaria de Falla (Amperios - Escala Log)',
          color: '#94a3b8',
          font: { size: 12, weight: 'bold' }
        }
      },
      y: {
        type: 'logarithmic',
        min: 0.01,
        max: 100,
        grid: {
          color: 'rgba(148, 163, 184, 0.12)'
        },
        ticks: {
          color: '#94a3b8',
          font: { family: 'JetBrains Mono, monospace', size: 11 },
          callback: function (value) {
            if ([0.01, 0.05, 0.1, 0.5, 1, 5, 10, 50, 100].includes(value)) {
              if (value < 1) return `${(value * 1000).toFixed(0)} ms`;
              return `${value} s`;
            }
            return null;
          }
        },
        title: {
          display: true,
          text: 'Tiempo de Operación (Segundos - Escala Log)',
          color: '#94a3b8',
          font: { size: 12, weight: 'bold' }
        }
      }
    }
  };

  if (tccChartInstance) {
    tccChartInstance.data.datasets = datasets;
    tccChartInstance.options = options;
    tccChartInstance.update();
  } else {
    tccChartInstance = new Chart(ctx, {
      type: 'line',
      data: { datasets },
      options
    });
  }
}
