const ABOUT_CATALOG_URL = "/kit/catalogo.json";

async function loadImpactMetrics() {
  const metrics = {
    origins: document.getElementById("impact-origin-count"),
    roasts: document.getElementById("impact-roast-count"),
    grammages: document.getElementById("impact-grammage-count")
  };
  const status = document.getElementById("impact-data-status");
  const container = document.querySelector(".impact-metrics");
  if (!status || !container || Object.values(metrics).some((element) => !element)) return;

  container.setAttribute("aria-busy", "true");
  try {
    const response = await fetch(ABOUT_CATALOG_URL, {
      headers: { Accept: "application/json" }
    });
    if (!response.ok) {
      throw new Error(`No se pudo cargar el catálogo de referencia (HTTP ${response.status}).`);
    }

    const catalog = await response.json();
    if (!Array.isArray(catalog) || catalog.length === 0) {
      throw new Error("El catálogo de referencia no contiene productos.");
    }

    const origins = new Set(catalog.map((product) => product.origen).filter(Boolean));
    const roasts = new Set(catalog.map((product) => product.tueste).filter(Boolean));
    const grammages = new Set(
      catalog.flatMap((product) =>
        Array.isArray(product.variantes)
          ? product.variantes.map((variant) => variant.gramaje).filter(Boolean)
          : []
      )
    );

    metrics.origins.textContent = String(origins.size);
    metrics.roasts.textContent = String(roasts.size);
    metrics.grammages.textContent = String(grammages.size);
    status.textContent = "Cifras calculadas a partir de los productos de ejemplo.";
  } catch (error) {
    console.error("[about] Error al cargar métricas:", error);
    Object.values(metrics).forEach((element) => {
      element.textContent = "—";
    });
    status.textContent = "No fue posible cargar las cifras de la selección.";
    status.setAttribute("role", "alert");
  } finally {
    container.setAttribute("aria-busy", "false");
  }
}

document.addEventListener("DOMContentLoaded", loadImpactMetrics);
