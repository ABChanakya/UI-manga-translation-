# YOMU — Fan Translation & Quality Calibration Workspace

YOMU is an advanced, high-performance workspace engineered for translation workflows, manga layout typesetting, optical character recognition (OCR), and machine translation analysis. Incorporating an optimized fan Reader Portal alongside deep Translation Studio controls, it unifies scanlators, proofreaders, and fans into a single cohesive publishing ecosystem.

---

## 🎨 Architectural Overview

YOMU is styled with client-side performance, accessibility, and architectural discipline in mind. Adhering to the principles of **Progressive Disclosure**, complex parameters are configured automatically under the hood to prevent feature bloat, while advanced telemetry logs, direct LLM adjustments, and sound-effect parameters are tucked away behind clean, low-intensity drawer toggles and expandable folds.

### 🎭 Dual Persona Controls
- **Translation Studio Control (Dashboard & Review Canvas):** Where typesetters, redrawers, and translators align translation memory tables, clean speech bubbles, and calibrate custom quantized LLM model outputs.
- **Fan Reader Portal (Live Sandbox):** An immersive reader layout displaying live high-resolution canvas streams, complete with performance indicators, subscriber analytics, and customizable font scaling.

---

## 🚀 Key Iterations Designed & Implemented

### 1. 6-Step Animated Onboarding Tour Mode
To onboard team leads and typesetting operators safely into the YOMU lifecycle pipeline, we implemented a state-driven, interactive walkthrough.
- **Dashed Kinetic Highlighter:** A pulsing dashed focus ring (`#tour-dashed-highlighter`) aligns dynamically around hot elements with micro-anchored visual indicators.
- **Fluid Automatic Scrolling:** Integrates `scrollIntoView` behavior to adjust side panels and viewport layout offsets smoothly between steps.
- **Adaptive Theme Styling:** The onboarding cards and indicators dynamically inherit the active global color palettes.
- **Progressive Disclosure Accordions:** Deep technical details (e.g., token thresholds, voice register algorithms, model comparative data) are tucked behind a collapsible fold inside each step tooltip, allowing curious operators to explore details without overwhelming simple onboarding workflows.
- **Resilient Memory:** Completed tours trigger local persistence layers via `localStorage` to prevent repeating intrusive setups on subsequent logins.

### 2. Live Directory Search & Categorization Engine
An optimized search field allows typesetting directors to browse massive translation repositories instantaneously.
- **Spring-Action Search Input:** Expands seamlessly from `w-48` to `w-60` on focus with smooth transition curves (`focus:w-60 duration-300`).
- **Interactive Quick-Clear Action:** Provides a clean dismissal icon when a query is written, with an associated sound indicator or notification toast confirming active filter resets.
- **Aesthetic Empty States:** Generates a custom bento-style dashed border illustration when querying returns empty-handed, offering single-click resets back to stable filtered limits.
- **Cross-category Alignment:** Integrates with tab filtering categories (All, Ongoing, Completed, Planning) to refine lookup sets instantly.

### 3. High-Contrast Multi-Theme Core
Designed around an immersive manga ink workspace style, users can swap between high-contrast layout color profiles:
- **Mechanical Ink Red (Default):** Deep, pure crimson alerts, high-visibility boundaries, and dark charcoal backgrounds.
- **Neon Cyan (Electric Volt):** Tech-forward bright cyan borders, retro layout grids, and blue-tinted dark backplates.
- **High-Octane Volt Green:** High visibility green alerts, bright indicators, and high contrast contrast scales.

### 4. Custom Command Palette Actions
A global interface listener (`CMD/CTRL + K`) can launch contextual workflows anywhere:
- `C` + `V` → Immediately open active character voice cast synthesis roster configurations.
- `T` + `G` → Forces a restart of the onboarding calibration tour.

---

## 🛠️ Technology Stack & Optimization

* **Framework:** React 18+ with TypeScript (strictly typed, fully modular interfaces).
* **Styling & Theming:** Tailwind CSS engine incorporating dynamic theme css variables and custom grid meshes.
* **Animations:** Framer Motion (imported from `motion/react`) for route-level page fades and smooth accordion toggling.
* **Component Splitting:** Clean separation between state stores (`/src/lib/store.ts`), tour step selectors (`/src/hooks/useTourStepper.ts`), dialog systems, and views.
