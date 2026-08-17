/**
 * Motor de Cálculo y Modelado de Protecciones Eléctricas
 * GE Multilin 750/760 Feeder Protection System
 * Normas: IEEE C37.112 / IEC 60255 / ANSI C37.90
 */

export const CURVE_MODELS = {
  ansi_extremely_inverse: {
    id: 'ansi_extremely_inverse',
    name: 'ANSI Extremadamente Inversa',
    family: 'ANSI/IEEE',
    formula: (I_ratio, TD) => {
      if (I_ratio <= 1.0) return Infinity;
      return TD * (28.2 / (Math.pow(I_ratio, 2.0) - 1.0) + 0.1217);
    },
    equationStr: 't = TD × [ 28.2 / ((I/Ip)² - 1) + 0.1217 ]'
  },
  ansi_very_inverse: {
    id: 'ansi_very_inverse',
    name: 'ANSI Muy Inversa',
    family: 'ANSI/IEEE',
    formula: (I_ratio, TD) => {
      if (I_ratio <= 1.0) return Infinity;
      return TD * (19.61 / (Math.pow(I_ratio, 2.0) - 1.0) + 0.491);
    },
    equationStr: 't = TD × [ 19.61 / ((I/Ip)² - 1) + 0.491 ]'
  },
  ansi_normally_inverse: {
    id: 'ansi_normally_inverse',
    name: 'ANSI Normalmente Inversa',
    family: 'ANSI/IEEE',
    formula: (I_ratio, TD) => {
      if (I_ratio <= 1.0) return Infinity;
      return TD * (0.0086 / (Math.pow(I_ratio, 0.02) - 1.0) + 0.0185);
    },
    equationStr: 't = TD × [ 0.0086 / ((I/Ip)^0.02 - 1) + 0.0185 ]'
  },
  ansi_moderately_inverse: {
    id: 'ansi_moderately_inverse',
    name: 'ANSI Moderadamente Inversa',
    family: 'ANSI/IEEE',
    formula: (I_ratio, TD) => {
      if (I_ratio <= 1.0) return Infinity;
      return TD * (0.0515 / (Math.pow(I_ratio, 0.02) - 1.0) + 0.1140);
    },
    equationStr: 't = TD × [ 0.0515 / ((I/Ip)^0.02 - 1) + 0.1140 ]'
  },
  iec_curve_a: {
    id: 'iec_curve_a',
    name: 'IEC Curva A (Inversa Estándar)',
    family: 'IEC 60255',
    formula: (I_ratio, TD) => {
      if (I_ratio <= 1.0) return Infinity;
      return TD * (0.14 / (Math.pow(I_ratio, 0.02) - 1.0));
    },
    equationStr: 't = TD × [ 0.14 / ((I/Ip)^0.02 - 1) ]'
  },
  iec_curve_b: {
    id: 'iec_curve_b',
    name: 'IEC Curva B (Muy Inversa)',
    family: 'IEC 60255',
    formula: (I_ratio, TD) => {
      if (I_ratio <= 1.0) return Infinity;
      return TD * (13.5 / (Math.pow(I_ratio, 1.0) - 1.0));
    },
    equationStr: 't = TD × [ 13.5 / ((I/Ip) - 1) ]'
  },
  iec_curve_c: {
    id: 'iec_curve_c',
    name: 'IEC Curva C (Extremadamente Inversa)',
    family: 'IEC 60255',
    formula: (I_ratio, TD) => {
      if (I_ratio <= 1.0) return Infinity;
      return TD * (80.0 / (Math.pow(I_ratio, 2.0) - 1.0));
    },
    equationStr: 't = TD × [ 80.0 / ((I/Ip)² - 1) ]'
  },
  definite_time: {
    id: 'definite_time',
    name: 'Tiempo Definido (Definite Time)',
    family: 'Definite Time',
    formula: (I_ratio, TD) => {
      if (I_ratio < 1.0) return Infinity;
      return TD;
    },
    equationStr: 't = TD (constante si I ≥ Ip)'
  }
};

export const MULTILIN_LIMITS = {
  pickup_min: 0.05,       // x CT
  pickup_max: 20.00,      // x CT
  pickup_step: 0.01,
  time_delay_min: 0.00,   // seconds
  time_delay_max: 600.00, // seconds
  dropout_percent_min: 97.0, // 97%
  dropout_percent_max: 98.0, // 98%
  hardware_tripping_time_ms: 45 // Multilin solid-state trip speed (~45ms)
};

/**
 * Realiza el cálculo completo de ajustes de protección ANSI 50 y 51
 * conforme a los parámetros ingresados y las especificaciones del Multilin 750/760.
 */
export function calculateProtectionSettings(params) {
  const {
    icc_max,          // Corriente de cortocircuito máxima en amperios (ej: 4500)
    ct_primary,       // TC Primario en amperios (ej: 1000)
    ct_secondary = 5, // TC Secundario en amperios (5 o 1)
    k_margin = 1.20,  // Margen de asimetría / seguridad (1.05 - 1.50)
    ansi50_delay = 0.00, // Retardo intencional 50 (segundos)
    ansi50_phases = '3', // '1', '2', '3' fases
    ansi51_curve = 'ansi_very_inverse',
    ansi51_pickup_mult = 1.20, // Pickup 51 en x CT (habitualmente 1.1 - 1.5x nominal o según estudio)
    ansi51_time_dial = 1.5,     // Multiplicador de tiempo / TD (0.05 a 100)
    nominal_load_current = null // Corriente de carga nominal (opcional)
  } = params;

  // 1. Cálculos ANSI 50 (Instantáneo / IOC)
  const i_pickup_50_primary = icc_max * k_margin;
  const multilin_setting_50 = i_pickup_50_primary / ct_primary;
  const dropout_current_50_primary = i_pickup_50_primary * (MULTILIN_LIMITS.dropout_percent_max / 100);

  // Validaciones ANSI 50
  const warnings_50 = [];
  const errors_50 = [];

  if (multilin_setting_50 > MULTILIN_LIMITS.pickup_max) {
    errors_50.push({
      code: 'LIMIT_EXCEEDED_MAX',
      message: `El ajuste ANSI 50 (${multilin_setting_50.toFixed(2)} × CT) supera el límite máximo permitido por el relé Multilin 750/760 (20.00 × CT).`,
      recommendation: `Aumente la relación del Transformador de Corriente (TC Primario > ${(i_pickup_50_primary / 20.0).toFixed(0)} A).`
    });
  } else if (multilin_setting_50 < MULTILIN_LIMITS.pickup_min) {
    errors_50.push({
      code: 'LIMIT_EXCEEDED_MIN',
      message: `El ajuste ANSI 50 (${multilin_setting_50.toFixed(2)} × CT) es inferior al umbral mínimo del equipo (0.05 × CT).`,
      recommendation: `Disminuya la relación del Transformador de Corriente (TC Primario actual sobredimensionado).`
    });
  }

  if (multilin_setting_50 > 15.0 && multilin_setting_50 <= MULTILIN_LIMITS.pickup_max) {
    warnings_50.push({
      code: 'NEAR_UPPER_LIMIT',
      message: `El ajuste de 50 está cercano al fondo de escala (${multilin_setting_50.toFixed(2)} × CT). Verifique que el TC no se sature para esta magnitud de falla.`
    });
  }

  // 2. Cálculos ANSI 51 (Temporizado / TOC)
  const i_pickup_51_primary = ansi51_pickup_mult * ct_primary;
  const multilin_setting_51 = ansi51_pickup_mult;
  const curveModel = CURVE_MODELS[ansi51_curve] || CURVE_MODELS.ansi_very_inverse;

  // Tiempo de operación calculado de 51 para la corriente de cortocircuito Icc
  const i_ratio_at_icc = icc_max / i_pickup_51_primary;
  let t_trip_51_at_icc = Infinity;
  if (i_ratio_at_icc > 1.0) {
    t_trip_51_at_icc = curveModel.formula(i_ratio_at_icc, ansi51_time_dial);
  }

  // Tiempo total de operación de ANSI 50
  // Tiempo intencional + retardo propio del relé
  const t_trip_50_total_sec = ansi50_delay + (MULTILIN_LIMITS.hardware_tripping_time_ms / 1000.0);

  // Evaluación de coordinación: ¿Quién opera ante Icc?
  let primary_operating_function = 'ANSI 50 (Instantáneo)';
  let effective_trip_time_sec = t_trip_50_total_sec;

  if (icc_max < i_pickup_50_primary) {
    // Si la falla no alcanza el umbral de 50, opera 51
    primary_operating_function = 'ANSI 51 (Temporizado)';
    effective_trip_time_sec = t_trip_51_at_icc;
  } else {
    // Falla alcanza 50: 50 opera instantáneamente
    if (t_trip_50_total_sec < t_trip_51_at_icc) {
      primary_operating_function = 'ANSI 50 (Instantáneo - Zona Principal)';
      effective_trip_time_sec = t_trip_50_total_sec;
    } else {
      primary_operating_function = 'ANSI 51 (Temporizado)';
      effective_trip_time_sec = t_trip_51_at_icc;
    }
  }

  return {
    inputs: {
      icc_max,
      ct_primary,
      ct_secondary,
      k_margin,
      ansi50_delay,
      ansi50_phases,
      ansi51_curve,
      ansi51_pickup_mult,
      ansi51_time_dial,
      nominal_load_current
    },
    ansi50: {
      pickup_primary_A: i_pickup_50_primary,
      pickup_multilin_xCT: multilin_setting_50,
      dropout_primary_A: dropout_current_50_primary,
      delay_sec: ansi50_delay,
      hardware_trip_time_ms: MULTILIN_LIMITS.hardware_tripping_time_ms,
      total_trip_time_sec: t_trip_50_total_sec,
      phases_logic: ansi50_phases,
      valid: errors_50.length === 0,
      errors: errors_50,
      warnings: warnings_50
    },
    ansi51: {
      curve_id: ansi51_curve,
      curve_name: curveModel.name,
      curve_family: curveModel.family,
      equation_str: curveModel.equationStr,
      pickup_primary_A: i_pickup_51_primary,
      pickup_multilin_xCT: multilin_setting_51,
      time_dial: ansi51_time_dial,
      trip_time_at_icc_sec: t_trip_51_at_icc,
      trip_time_at_icc_ms: t_trip_51_at_icc * 1000
    },
    system_analysis: {
      primary_operating_function,
      effective_trip_time_sec,
      effective_trip_time_ms: effective_trip_time_sec * 1000,
      is_instantaneous_active_for_icc: icc_max >= i_pickup_50_primary
    }
  };
}

/**
 * Genera puntos (I en Amperios, t en segundos) para trazar la curva TCC completa en gráfico log-log
 */
export function generateTCCCurvePoints(settings, currentRange = { minMultiplier: 1.05, maxMultiplier: 30.0, steps: 120 }) {
  const { ansi51, ansi50, inputs } = settings;
  const curve = CURVE_MODELS[ansi51.curve_id] || CURVE_MODELS.ansi_very_inverse;
  const ip_51 = ansi51.pickup_primary_A;
  const ip_50 = ansi50.pickup_primary_A;
  const time50 = ansi50.total_trip_time_sec;

  const points51 = [];
  const pointsCombined = [];

  const logMin = Math.log10(currentRange.minMultiplier);
  const logMax = Math.log10(currentRange.maxMultiplier);
  const stepSize = (logMax - logMin) / (currentRange.steps - 1);

  for (let i = 0; i < currentRange.steps; i++) {
    const mult = Math.pow(10, logMin + i * stepSize);
    const i_prim = ip_51 * mult;
    const t51 = curve.formula(mult, ansi51.time_dial);

    if (t51 !== Infinity && !isNaN(t51) && t51 > 0.001 && t51 < 10000) {
      points51.push({ x: i_prim, y: t51 });

      // Curva combinada (corte con ANSI 50 si I >= Ip50)
      if (i_prim >= ip_50) {
        pointsCombined.push({ x: i_prim, y: Math.min(t51, time50) });
      } else {
        pointsCombined.push({ x: i_prim, y: t51 });
      }
    }
  }

  return {
    curve51: points51,
    curveCombined: pointsCombined,
    instantaneousLine: [
      { x: ip_50, y: 1000 },
      { x: ip_50, y: time50 },
      { x: ip_51 * currentRange.maxMultiplier, y: time50 }
    ],
    operatingPoint: {
      x: inputs.icc_max,
      y: settings.system_analysis.effective_trip_time_sec
    }
  };
}
