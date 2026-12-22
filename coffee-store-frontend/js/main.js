const BASE_URL = new URL("/", window.location.origin).href;
window.BASE_URL = BASE_URL;

function loadComponent(containerId, relativePath, callback) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const url = new URL(relativePath, BASE_URL);
  fetch(url)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return response.text();
    })
    .then((markup) => {
      container.innerHTML = markup;
      window.applySiteConfig?.(container);
      if (callback) callback();
    })
    .catch((error) => {
      console.error(`[loadComponent] Unable to load ${url}:`, error);
      container.innerHTML = `<p role="alert">No se pudo cargar este componente: ${error.message}</p>`;
    });
}

function initNavbar() {
  const navShell = document.querySelector(".nav-container-full");
  if (navShell) {
    const updateCompactHeader = () => {
      const shouldCompact = window.scrollY > 24;
      if (navShell.classList.contains("is-compact") !== shouldCompact) {
        navShell.classList.toggle("is-compact", shouldCompact);
      }
    };

    window.addEventListener("scroll", updateCompactHeader, { passive: true });
    updateCompactHeader();
  }

  document.querySelectorAll(".opcionesBarra").forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = new URL(link.href, window.location.origin);
      if (target.pathname === window.location.pathname) return;

      const transition = document.getElementById("coffecup-transition");
      if (!transition) return;

      event.preventDefault();
      sessionStorage.setItem("coffeeAnimation", "played");
      transition.style.display = "flex";
      transition.classList.add("launching");
      window.setTimeout(() => {
        window.location.assign(target.href);
      }, 700);
    });
  });

  const navLinks = document.querySelectorAll(".nav-link");
  const menuCollapse = document.getElementById("navbarMenu");
  const usuarioActivo = JSON.parse(localStorage.getItem("usuarioActivo"));
  const userInfo = document.getElementById("user-info");
  const userName = document.getElementById("user-name");
  const authBtn = document.getElementById("nav-auth-btn");
  const adminLink = document.getElementById("admin-link");

  const lastUserId = localStorage.getItem("lastUserId");
  const currentUserId = usuarioActivo ? usuarioActivo.id : null;
  if (lastUserId && currentUserId && lastUserId !== String(currentUserId)) {
    localStorage.removeItem("carritoCafe");
  }
  if (currentUserId) {
    localStorage.setItem("lastUserId", String(currentUserId));
  }

  if (usuarioActivo && authBtn && userInfo && userName) {
    const fullName = usuarioActivo.name || usuarioActivo.fullName || "Usuario";
    userName.textContent = fullName.split(" ")[0];
    userInfo.style.display = "flex";
    authBtn.innerHTML = '<i class="bi bi-box-arrow-right" aria-hidden="true"></i> Cerrar sesión';
    authBtn.classList.remove("login-btn");
    authBtn.classList.add("logout-btn");
    if (adminLink && usuarioActivo.role === "ADMIN") {
      adminLink.style.display = "flex";
    }

    authBtn.onclick = () => {
      localStorage.removeItem("usuarioActivo");
      localStorage.removeItem("authToken");
      window.location.assign("/");
    };
  } else if (authBtn && userInfo && userName) {
    userInfo.style.display = "none";
    authBtn.innerHTML = '<i class="bi bi-person" aria-hidden="true"></i> Iniciar sesión';
    authBtn.classList.remove("logout-btn");
    authBtn.classList.add("login-btn");
    if (adminLink) adminLink.style.display = "none";
    authBtn.onclick = () => window.location.assign("/cuenta.html");
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (window.innerWidth < 992 && menuCollapse?.classList.contains("show")) {
        bootstrap.Collapse.getOrCreateInstance(menuCollapse).hide();
      }
    });
  });
}

function initEditorialMotion() {
  const revealSelector = [
    ".home-hero-copy",
    ".home-hero-art",
    ".section-intro",
    ".profile-card",
    ".home-section-heading",
    ".coffee-card",
    ".grid-container > .card",
    ".home-closing",
    ".about-hero-copy",
    ".about-hero-art",
    ".about-section-heading",
    ".value-card",
    ".impact-copy",
    ".impact-metric",
    ".about-cta"
  ].join(",");

  if (
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.14,
    rootMargin: "0px 0px -36px 0px"
  });

  function observeTarget(element) {
    if (!(element instanceof HTMLElement) || !element.matches(revealSelector)) {
      return;
    }

    if (element.classList.contains("motion-reveal")) {
      return;
    }

    const siblings = Array.from(element.parentElement?.children || [])
      .filter((sibling) => sibling.matches(revealSelector));
    const delay = Math.min(siblings.indexOf(element), 5) * 85;
    element.style.setProperty("--motion-delay", `${delay}ms`);
    element.classList.add("motion-reveal");
    observer.observe(element);
  }

  function scan(root) {
    if (root instanceof HTMLElement) {
      observeTarget(root);
      root.querySelectorAll(revealSelector).forEach(observeTarget);
    }
  }

  scan(document.body);

  const mutations = new MutationObserver((records) => {
    records.forEach((record) => {
      record.addedNodes.forEach((node) => scan(node));
    });
  });
  mutations.observe(document.body, { childList: true, subtree: true });
}

document.addEventListener("DOMContentLoaded", () => {
  initEditorialMotion();
  loadComponent("navbar-container", "components/navBar/navBar.html", initNavbar);
  loadComponent("footer-container", "components/footer/footer.html");
  if (document.getElementById("register-container")) {
    loadComponent("register-container", "components/register/register.html", cargarFormRegister);
  }
  if (document.getElementById("login-container")) {
    loadComponent("login-container", "components/login/login.html", inicializarLogin);
  }
  if (document.getElementById("contact-container")) {
    loadComponent("contact-container", "components/contact/contact.html", cargarFormContact);
  }
  loadComponent("carrito-container", "components/cart/cart.html", () => {
    if (typeof initCart === "function") {
      initCart();
    } else {
      console.error("initCart is unavailable after the cart component loaded.");
    }
  });
});
