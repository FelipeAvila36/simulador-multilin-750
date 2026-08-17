# Simulador y Calculador de Protecciones Eléctricas GE Multilin™ 750/760 (ANSI 50/51)

Aplicación web interactiva para ingenieros de protecciones y sistemas de potencia, diseñada para calcular, validar y visualizar los ajustes de sobrecorriente instantánea (**ANSI 50 / IOC**) y temporizada (**ANSI 51 / TOC**), con curvas características tiempo-corriente (**TCC**) y diagrama unifilar interactivo conforme a las especificaciones técnicas del relé **GE Vernova Multilin 750/760**.

---

## ⚡ Características Principales

1. **Calculadora ANSI 50 (Instantáneo / IOC):**
   * Cálculo del umbral primario: $I_{arranque} = K \times I_{cc\_max}$
   * Conversión a múltiplo de relé: $\text{Pickup}_{50} = \frac{I_{arranque}}{CT_{primario}} \times CT$
   * Validación de límites de hardware del Multilin 750/760 ($0.05$ a $20.00 \times CT$).
   * Ajuste de retardo intencional ($0.00$ a $600.00\text{ s}$) y lógica de fases (1, 2 o 3 fases).

2. **Calculadora ANSI 51 (Temporizado / TOC) & Curvas TCC:**
   * Soporte para curvas normalizadas **ANSI/IEEE C37.112** (Extremadamente Inversa, Muy Inversa, Normalmente Inversa, Moderadamente Inversa, Tiempo Definido) y curvas **IEC 60255** (Curva A, B, C).
   * Gráfico TCC interactivo en escala Log-Log (Amperios vs Segundos).
   * Cálculo del tiempo exacto de despeje ante la magnitud de falla ingresada.

3. **Diagrama Unifilar Interactivo (SLD):**
   * Esquema unifilar animado con Fuente, Interruptor 52, TC, Relé Multilin 750 y Punto de Falla.
   * Simulación interactiva de disparo y apertura del disyuntor en milisegundos.

4. **Tabla de Setpoints GE EnerVista 750 & Exportación:**
   * Formato idéntico a las pantallas de ajuste de EnerVista 750.
   * Generador de reporte técnico imprimible / exportable a PDF con memoria de cálculo.

---

## 🚀 Despliegue en GitHub Pages

Esta aplicación es 100% estática (HTML5 / CSS3 / JavaScript) y no requiere servidor backend. Se puede desplegar directamente con **GitHub Pages** en 2 minutos.

---

## 📄 Licencia y Referencias Técnicas
* Manual y catálogo técnico del fabricante: **GE Vernova Multilin™ 750/760 Feeder Protection System**.
* Normas: **IEEE C37.112**, **IEEE C37.90**, **IEC 60255**.
