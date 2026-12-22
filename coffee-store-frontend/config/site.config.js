const siteRuntime = window.SITE_RUNTIME_CONFIG || {};
const siteConfigScriptUrl = document.currentScript?.src || window.location.href;
if (!siteRuntime.API_BASE_URL) {
  throw new Error("API_BASE_URL must be configured for this deployment.");
}

window.SITE_CONFIG = Object.freeze({
  brandName: "Café de Origen",
  logo: new URL("../assets/icons/coffee-brand.svg", siteConfigScriptUrl).href,
  currency: "COP",
  language: "es",
  API_BASE_URL: (siteRuntime.API_BASE_URL || "").replace(/\/+$/, ""),
  CLOUDINARY_UPLOAD_URL: siteRuntime.CLOUDINARY_UPLOAD_URL || "",
  CLOUDINARY_UPLOAD_PRESET: siteRuntime.CLOUDINARY_UPLOAD_PRESET || "",
  formatCurrency(amount) {
    return new Intl.NumberFormat(this.language, {
      style: "currency",
      currency: this.currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(Number(amount));
  }
});

window.applySiteConfig = (root = document) => {
  root.querySelectorAll("[data-site-brand]").forEach((element) => {
    element.textContent = window.SITE_CONFIG.brandName;
  });
  root.querySelectorAll("[data-site-logo]").forEach((element) => {
    if ("src" in element) {
      element.src = window.SITE_CONFIG.logo;
      element.alt = window.SITE_CONFIG.brandName;
    } else {
      element.href = window.SITE_CONFIG.logo;
    }
  });
  root.querySelectorAll("[data-brand-title]").forEach((element) => {
    document.title = `${window.SITE_CONFIG.brandName} | ${element.dataset.brandTitle}`;
  });
  document.documentElement.lang = window.SITE_CONFIG.language;
};

document.addEventListener("DOMContentLoaded", () => window.applySiteConfig());
