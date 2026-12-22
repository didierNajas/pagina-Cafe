# Configuración de Combo OC (oc-radeon, oc-coder, oc-cerebro, oc-fast)

Este archivo define la asignación y perfiles de ejecución para maximizar el rendimiento con hardware local y respaldos en la nube.

## Perfiles Activos
- **oc-radeon (Hardware Acceleration & Low-Footprint Local Execution):**
  - Motor predeterminado para tareas locales.
  - Prioriza comandos en PowerShell limpios, diffs mínimos y uso directo de la memoria local (RTX 3050).

- **oc-cerebro (Análisis y Arquitectura en la Nube):**
  - Modelo: `9router/fusion-1m-coder`
  - Uso: Planificación, diseño de arquitectura de software, validación de dependencias y consultas de lógica compleja en Spring Boot o Frontend.

- **oc-coder (Ejecución y Refactorización Híbrida):**
  - Uso: Implementación de código en JavaScript, HTML, CSS y Java. Aplica estrictamente la regla de 1 archivo por subagente para evitar sobrecarga de contexto.

- **oc-fast (Exploración Ultrarrápida):**
  - Uso: Búsqueda de archivos, lectura ligera de logs y verificación rápida de directorios sin consumir tokens innecesarios.

---
*Configuración aplicada y lista para operar bajo los protocolos estrictos de OpenCode.*
