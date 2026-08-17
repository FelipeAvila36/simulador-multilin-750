/**
 * Módulo de Exportación y Generación de Reportes Técnicos
 * Genera hojas de cálculo de ajuste y tablas para GE EnerVista 750 Setup.
 */

export function generateEnerVistaTableHTML(calcResult) {
  const { inputs, ansi50, ansi51, system_analysis } = calcResult;

  return `
    <div class="enervista-panel">
      <div class="enervista-header">
        <div class="enervista-title">
          <span class="enervista-logo">GE Multilin™</span>
          <h4>Parámetros de Ajuste - EnerVista 750/760 Setup</h4>
        </div>
        <button id="btn-copy-settings" class="btn-action-sm">
          📋 Copiar Ajustes
        </button>
      </div>

      <div class="table-responsive">
        <table class="settings-table">
          <thead>
            <tr>
              <th>Parámetro (EnerVista Menu)</th>
              <th>Valor Calculado</th>
              <th>Rango Permitido</th>
              <th>Unidad / Formato</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            <!-- S2 SYSTEM SETUP -->
            <tr class="section-row">
              <td colspan="5">S2: CURRENT SENSING & RATINGS</td>
            </tr>
            <tr>
              <td>Phase CT Primary (S2.1)</td>
              <td><strong>${inputs.ct_primary}</strong></td>
              <td>1 - 50000</td>
              <td>A</td>
              <td><span class="badge badge-ok">Válido</span></td>
            </tr>
            <tr>
              <td>Phase CT Secondary (S2.1)</td>
              <td><strong>${inputs.ct_secondary}</strong></td>
              <td>1 / 5</td>
              <td>A</td>
              <td><span class="badge badge-ok">Válido</span></td>
            </tr>

            <!-- S4 PHASE CURRENT / ANSI 50P -->
            <tr class="section-row">
              <td colspan="5">S4: PHASE OVERCURRENT 1 (ANSI 50P - IOC)</td>
            </tr>
            <tr>
              <td>Phase IOC 1 Function</td>
              <td><strong>ENABLED (Trip)</strong></td>
              <td>Disabled / Enabled</td>
              <td>-</td>
              <td><span class="badge badge-ok">Activo</span></td>
            </tr>
            <tr>
              <td>Phase IOC 1 Pickup</td>
              <td><strong>${ansi50.pickup_multilin_xCT.toFixed(2)}</strong></td>
              <td>0.05 - 20.00</td>
              <td>× CT (${ansi50.pickup_primary_A.toFixed(1)} A primario)</td>
              <td>${ansi50.valid ? '<span class="badge badge-ok">Válido</span>' : '<span class="badge badge-error">Fuera de Límite</span>'}</td>
            </tr>
            <tr>
              <td>Phase IOC 1 Delay</td>
              <td><strong>${ansi50.delay_sec.toFixed(2)}</strong></td>
              <td>0.00 - 600.00</td>
              <td>segundos</td>
              <td><span class="badge badge-ok">Válido</span></td>
            </tr>
            <tr>
              <td>Phase IOC 1 Phases Required</td>
              <td><strong>${ansi50.phases_logic === '1' ? 'Any One' : ansi50.phases_logic === '2' ? 'Any Two' : 'All Three'}</strong></td>
              <td>Any 1 / Any 2 / All 3</td>
              <td>Lógica</td>
              <td><span class="badge badge-ok">Válido</span></td>
            </tr>
            <tr>
              <td>Phase IOC 1 Dropout Level</td>
              <td><strong>97.5%</strong></td>
              <td>97 - 98% de Pickup</td>
              <td>% (${ansi50.dropout_primary_A.toFixed(1)} A)</td>
              <td><span class="badge badge-info">Fijo Fábrica</span></td>
            </tr>

            <!-- S4 PHASE CURRENT / ANSI 51P -->
            <tr class="section-row">
              <td colspan="5">S4: PHASE TIME OVERCURRENT 1 (ANSI 51P - TOC)</td>
            </tr>
            <tr>
              <td>Phase TOC 1 Function</td>
              <td><strong>ENABLED (Trip)</strong></td>
              <td>Disabled / Enabled</td>
              <td>-</td>
              <td><span class="badge badge-ok">Activo</span></td>
            </tr>
            <tr>
              <td>Phase TOC 1 Shape Curve</td>
              <td><strong>${ansi51.curve_name}</strong></td>
              <td>15 Curvas ANSI/IEC</td>
              <td>-</td>
              <td><span class="badge badge-ok">Válido</span></td>
            </tr>
            <tr>
              <td>Phase TOC 1 Pickup</td>
              <td><strong>${ansi51.pickup_multilin_xCT.toFixed(2)}</strong></td>
              <td>0.05 - 20.00</td>
              <td>× CT (${ansi51.pickup_primary_A.toFixed(1)} A)</td>
              <td><span class="badge badge-ok">Válido</span></td>
            </tr>
            <tr>
              <td>Phase TOC 1 Time Multiplier (TD)</td>
              <td><strong>${ansi51.time_dial.toFixed(2)}</strong></td>
              <td>0.00 - 100.00</td>
              <td>Multiplicador</td>
              <td><span class="badge badge-ok">Válido</span></td>
            </tr>
            <tr>
              <td>Phase TOC 1 Reset Characteristic</td>
              <td><strong>Instantaneous</strong></td>
              <td>Instantaneous / Linear</td>
              <td>-</td>
              <td><span class="badge badge-ok">Válido</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export function printEngineeringReport(calcResult) {
  const printWindow = window.open('', '_blank');
  const dateStr = new Date().toLocaleString('es-ES', { dateStyle: 'full', timeStyle: 'short' });
  const { inputs, ansi50, ansi51, system_analysis } = calcResult;

  const reportHTML = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>Reporte de Ajuste de Protecciones - GE Multilin 750/760</title>
      <style>
        body {
          font-family: 'Segoe UI', Arial, sans-serif;
          margin: 40px;
          color: #1e293b;
          line-height: 1.5;
        }
        .header {
          border-bottom: 3px solid #0284c7;
          padding-bottom: 12px;
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
        }
        h1 { margin: 0; font-size: 22px; color: #0f172a; }
        .subtitle { color: #64748b; font-size: 13px; margin-top: 4px; }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
        .card {
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          padding: 16px;
          background: #f8fafc;
        }
        .card h3 { margin-top: 0; font-size: 15px; color: #0369a1; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
        th, td { padding: 8px 10px; text-align: left; border-bottom: 1px solid #e2e8f0; }
        th { background: #e0f2fe; color: #0369a1; }
        .highlight { font-weight: bold; color: #0284c7; }
        .footer { margin-top: 40px; border-top: 1px solid #cbd5e1; padding-top: 12px; font-size: 11px; color: #94a3b8; text-align: center; }
        @media print {
          body { margin: 20px; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <h1>ESTUDIO Y MEMORIA DE AJUSTE DE PROTECCIONES</h1>
          <div class="subtitle">Equipo: Relé de Alimentador GE Vernova Multilin™ 750/760 | Normas IEEE C37 / IEC 60255</div>
        </div>
        <div style="text-align: right; font-size: 12px; color: #64748b;">
          Fecha: ${dateStr}
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3>1. Parámetros del Sistema y Estudio</h3>
          <table>
            <tr><td>Cortocircuito Máximo Base (Icc):</td><td class="highlight">${inputs.icc_max} A</td></tr>
            <tr><td>Relación TC Primario / Secundario:</td><td class="highlight">${inputs.ct_primary} / ${inputs.ct_secondary} A</td></tr>
            <tr><td>Margen de Asimetría / Seguridad (K):</td><td class="highlight">${inputs.k_margin}</td></tr>
            <tr><td>Relación de Transformación TC (RTC):</td><td class="highlight">${(inputs.ct_primary / inputs.ct_secondary).toFixed(1)}</td></tr>
          </table>
        </div>

        <div class="card">
          <h3>2. Resultados de Operación Prevista</h3>
          <table>
            <tr><td>Función Principal de Despeje:</td><td class="highlight">${system_analysis.primary_operating_function}</td></tr>
            <tr><td>Tiempo de Disparo Calculado:</td><td class="highlight">${system_analysis.effective_trip_time_sec < 1 ? system_analysis.effective_trip_time_ms.toFixed(1) + ' ms' : system_analysis.effective_trip_time_sec.toFixed(3) + ' s'}</td></tr>
            <tr><td>Estado Límite ANSI 50:</td><td class="highlight">${ansi50.valid ? 'Dentro de especificación (0.05-20.00x)' : 'Advertencia / Revisar TC'}</td></tr>
          </table>
        </div>
      </div>

      <div class="card" style="margin-bottom: 24px;">
        <h3>3. Ajustes Finales Recomendados para GE EnerVista 750</h3>
        <table>
          <thead>
            <tr>
              <th>Función ANSI</th>
              <th>Parámetro Multilin</th>
              <th>Ajuste Primario (A)</th>
              <th>Ajuste de Relé (x CT / TD)</th>
              <th>Retardo / Curva</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>ANSI 50P (IOC)</strong></td>
              <td>Phase IOC 1 Pickup</td>
              <td>${ansi50.pickup_primary_A.toFixed(1)} A</td>
              <td class="highlight">${ansi50.pickup_multilin_xCT.toFixed(2)} × CT</td>
              <td>Retardo: ${ansi50.delay_sec.toFixed(2)} s (Fases: ${ansi50.phases_logic})</td>
            </tr>
            <tr>
              <td><strong>ANSI 51P (TOC)</strong></td>
              <td>Phase TOC 1 Pickup</td>
              <td>${ansi51.pickup_primary_A.toFixed(1)} A</td>
              <td class="highlight">${ansi51.pickup_multilin_xCT.toFixed(2)} × CT</td>
              <td>${ansi51.curve_name} (TD = ${ansi51.time_dial.toFixed(2)})</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="footer">
        Generado automáticamente por el Simulador de Protecciones GE Multilin 750/760. Verifique los resultados contra la coordinación aguas arriba/aguas abajo antes de programar en terreno.
      </div>

      <script>
        window.onload = function() { window.print(); };
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(reportHTML);
  printWindow.document.close();
}
