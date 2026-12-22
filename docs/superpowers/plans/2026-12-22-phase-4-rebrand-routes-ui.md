# Phase 4 Rebrand, Routes, and UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the former project identity and nested frontend URLs with a clean coffee-store structure and a contemporary editorial visual design.

**Architecture:** Rename the two project directories, flatten user-facing HTML pages to stable root URLs, and keep Express responsible for static delivery and runtime frontend configuration. Retain the existing backend API and coffee domain, while rebuilding shared design tokens, the home page, and the nosotros page around the configurable brand.

**Tech Stack:** Java 17, Maven, Node.js, Express, vanilla JavaScript, HTML, CSS.

**Spec:** Phase 4 requirements supplied in the user conversation; no separate design document.

## Global Constraints

- Rename the frontend root to `coffee-store-frontend` and the backend root to `coffee-store-backend`.
- Use lowercase root page URLs: `/`, `/nosotros.html`, `/catalogo.html`, `/contacto.html`, `/cuenta.html`, and `/admin.html`.
- Remove hosting-specific route detection from frontend `main.js`; preserve runtime `site.config.js` injection, payment preference behavior, and existing REST API routes.
- Keep the coffee-store domain and Java models/routes unchanged in this phase.
- Use an editorial coffee palette including `#F6F2EA`, `#C87D4B`, and `#2B3A2E`, with accessible contrast and responsive layouts.
- Remove the copied legacy homepage-assets directory under `assets/img/` after confirming it has no active references.
- Preserve the pre-existing root `.vscode/settings.json` user change; only update settings when a stale project path is present.

## Review Focus

- Flattened pages must still load CSS, scripts, images, and dynamically loaded components from the frontend root; smoke-test every clean page route and its primary assets.
- Express static pages must not shadow `/config/site.config.js` or `/create_preference`; request both runtime configuration and the clean catalog URL during server smoke tests.
- Keep configurable brand name, logo, currency, language, and environment-provided API URL functioning after the route changes; verify runtime config contains no embedded secrets.
- Home product cards must show tasting notes and gram weight from the existing coffee catalog data, and skeletons must be replaced with meaningful content or an explicit error state; inspect both the initial and loaded home states.
- Navigation and page layouts must remain usable at narrow viewport widths; inspect the home and nosotros layouts at mobile and desktop widths.

---

### Task 1: Renaming Project Roots and Cleaning Page Routes

**Files:**
- Rename: the existing frontend project root to `coffee-store-frontend/`
- Rename: the existing backend project root to `coffee-store-backend/`
- Rename/move: page HTML to frontend root as `index.html`, `nosotros.html`, `catalogo.html`, `contacto.html`, `cuenta.html`, and `admin.html`
- Rename: the mixed-case about, contact, and account page folders to `pages/nosotros/`, `pages/contacto/`, and `pages/cuenta/`
- Modify: frontend `js/server.js`, `js/main.js`, `js/login.js`, `js/admin.js`, `js/menuAdmin.js`, `components/navBar/navBar.html`, `components/footer/footer.html`
- Modify path-bearing references, if any: backend `Dockerfile` and `README.md`, frontend `.vscode/`, and `.idea/`

**Interfaces:**
- Consumes: the existing Express runtime config endpoint, `create_preference` endpoint, and component loader.
- Produces: root-level page URLs and component/resource URLs rooted at `/`; existing backend API routes remain unchanged.

- [ ] Move both project directories and update only discovered path-bearing IDE, script, Docker, and documentation references. Preserve the existing root `.vscode/settings.json` change.
- [ ] Move the existing home page content into `index.html`; place the other page HTML files at the named root-level routes, with page styles/scripts left in lowercase semantic folders.
- [ ] Replace legacy deep links and hosting-specific path rewriting with root-relative links and a component loader that fetches `/components/...` directly.
- [ ] Update Express payment return URLs to `/catalogo.html`, retaining the runtime-config and payment preference endpoints.
- [ ] Run `node --check` on the modified frontend JavaScript and search the repository for the old root names and deep page routes; expect no stale references.
- [ ] Start Express and verify `/`, `/nosotros.html`, `/catalogo.html`, `/contacto.html`, `/cuenta.html`, `/admin.html`, `/config/site.config.js`, and `/create_preference` remain routable.

### Task 2: Editorial Theme and Home Page

**Files:**
- Modify: `coffee-store-frontend/assets/css/theme.css`
- Modify: `coffee-store-frontend/components/navBar/navBar.css`, `components/footer/footer.css`, and `components/cart/cart.css`
- Modify: `coffee-store-frontend/pages/catalogo/catalogo.css` and `components/product/productCard.css`
- Modify: `coffee-store-frontend/components/menuAdmin/menuAdmin.html` and `js/catalogo.js`
- Modify: `coffee-store-frontend/config/site.config.js`
- Modify: `coffee-store-frontend/kit/catalogo.json`
- Create: `coffee-store-frontend/assets/icons/coffee-brand.svg`
- Modify: `coffee-store-frontend/index.html`, `pages/home/home.css`, and `js/home.js`
- Delete after reference check: the copied legacy homepage-assets directory under `coffee-store-frontend/assets/img/`

**Interfaces:**
- Consumes: root-relative routes from Task 1 and `window.SITE_CONFIG` for brand, logo, currency, language, and API configuration.
- Produces: shared editorial CSS variables and a responsive home page with hero, coffee origin/roast profiles, product cards, and skeleton loading states. Home cards consume `kit/catalogo.json`; each item exposes its image path and existing tasting-note, origin, roast, and variant-grammage data.

- [ ] Define shared color, typography, spacing, surface, and border tokens using the specified warm cream, copper, and forest palette; update the shared navigation, footer, cart, and catalog product-card styles to consume these tokens without changing functional IDs/classes.
- [ ] Set the configurable brand logo to the new original coffee SVG and replace active references to the previous logo/icon assets.
- [ ] Replace the slider/video homepage with an asymmetric hero, origin and roast sections, and minimal coffee product cards showing tasting notes and the first available variant's gram weight.
- [ ] Add image paths to the existing `kit/catalogo.json` sample entries and have `home.js` fetch that file; implement accessible skeleton, empty, and explicit error/retry states without substituting successful-looking fallback data.
- [ ] Restyle the catalog page and product cards while preserving `catalogo-container`, `loading-state`, `.card`, `.product-name`, `.product-price`, and `.add-to-cart-btn` contracts used by the catalog and cart scripts.
- [ ] Verify desktop/mobile presentation and confirm homepage cards link to `/catalogo.html`; remove the legacy media directory once no active references remain.

### Task 3: Nosotros Page Redesign

**Files:**
- Modify: `coffee-store-frontend/nosotros.html`
- Modify: `coffee-store-frontend/pages/nosotros/acerca_de_nosotros.css`
- Modify or remove if no longer used: `coffee-store-frontend/js/about.js`

**Interfaces:**
- Consumes: shared theme tokens and root-relative routes from Tasks 1–2.
- Produces: an editorial about page with monochrome inline SVG line icons, visual impact metrics derived from the existing catalog sample data, and a direct `/catalogo.html` call to action.

- [ ] Replace emoji value icons with inline, accessible monochrome SVGs and revise page structure/copy to fit the new coffee-store identity.
- [ ] Add responsive counts for unique origin regions, roast profiles, and available gram weights from `kit/catalogo.json`, plus a prominent catalog call to action; remove personal team data and scripts if the redesigned page no longer uses them.
- [ ] Verify the page contains no emoji icons, the CTA resolves to `/catalogo.html`, and its desktop/mobile layouts remain readable.

### Task 4: Repository-Wide Verification and Documentation

**Files:**
- Modify only if required: `coffee-store-backend/README.md`, `coffee-store-backend/Dockerfile`, and frontend/backend `.vscode/` settings

**Interfaces:**
- Consumes: completed root renames, clean routes, and redesigned pages.
- Produces: documented launch paths and verification evidence for the full Phase 4 scope.

- [ ] Search tracked project content for former brand and project-root identifiers and old page paths; expect no matches.
- [ ] Run `.\mvnw.cmd test-compile` from `coffee-store-backend/`.
- [ ] Run `node --check` for every modified frontend JavaScript file and `git diff --check`.
- [ ] Start the frontend with its existing npm start command, verify the clean routes and runtime config over HTTP, then stop only the process started for this check.
- [ ] Review the final diff and confirm no backend models, API routes, secrets, or unrelated user changes were modified.
