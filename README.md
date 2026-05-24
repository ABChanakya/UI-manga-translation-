# YOMU — Fan Translation & Quality Calibration Workspace

YOMU is an advanced, high-performance web platform engineered for manga translation, layout typesetting, typesetting alignment, and model comparative analysis. Seamlessly unifying automated scanlation workflows with professional-grade manual calibration tools, YOMU bridges the gap between machine precision and fan craft.

---

## 🎭 Dual-Persona Core Architecture

YOMU utilizes a **Double-Gate Architecture** that lets team members toggle immediately between key workspaces depending on their dynamic roles:

### 1. Translation Studio (Operator Mode)
A heavy-duty typesetting and curation workspace where typesetters, redrawers, and directors clean, translates, and approve localized comic releases:
* **Interactive Quality Review Canvas:** An advanced redrawing workspace to fine-tune speech bubbles, modify overlay text, redraw backgrounds, mask structural assets, and compare translations side-by-side using local translation memory indicators.
* **Cast Voice Profiles (Synthesis Roster Drawer):** Establish linguistic guidelines for characters, calibrate exact honorific policies (e.g., `-sama`, `-kun`, `-dono`), control register constraints (casual, archaic, martial, military), and assign designated LLM parameters for speech synthesizers.
* **A/B Evaluation Harness:** A side-by-side comparative model-grading panel. Instantly test your fine-tuned quantized Gemma models against industry front-runners like Claude on metrics like reader sentiment retention, speed headers, and cultural nuance consistency.

### 2. Fan Reader Portal (Reader Mode)
A high-performance portal designed for final publication simulation and reader metrics tracking:
* **Manga Live Container:** High-fidelity vertical and paginated dynamic layout panels simulating live reader devices.
* **Layout Scaling Adjustments:** Readers can configure custom line heights, text weights, panel margins, and select active font sizes for customized accessibility.
* **Performance Telemetry:** Displays reading speeds, layout rendering efficiency, and engagement metrics under-the-hood.

---

## ✨ Primary UX & Performance Paradigms

### 1. Intelligent Onboarding Walkthrough Tour
Ensures typesetting operators can master the YOMU calibration pipeline safely.
* **Kinetic Highlighting Ring:** A pulsing dashed focus box wrapper (`#tour-dashed-highlighter`) positions itself on-the-fly around highlighted items with exact sub-pixel layout offsets.
* **Graceful Viewport Focus:** Seamlessly centers complex inputs and sidebar links into the screen using passive, debounced event listeners and optimized `requestAnimationFrame` scrolls.
* **Theme-Native Palette Interoperability:** Onboarding banners and tooltip focus rings synchronize in real-time with the global dashboard theme tokens.
* **Progressive Disclosure Accordions:** Deep technical specifications—such as LLM memory constraints, voice register registers, and speed thresholds—are tucked behind an expandable accordion fold. This keeps simple steps uncluttered while allowing curious operators to explore.
* **Persistent Verification State:** Complete or skipped sessions are immediately saved via standard `LocalStorage` keys to guarantee non-intrusive operations.

### 2. Instant Library Search & Metric-Tabs Refinement
* **Spring-Action Search Input:** An input box that stretches organically from `w-48` to `w-60` on user focus for balanced layout sizing, complete with smooth transition curves.
* **Instant Filter Dismissal:** Includes an interactive close icon (`X`) to clear filters with single-click precision, resetting category selectors concurrently.
* **Clean Empty States:** Features a customized bento-style dashed card UI when searches yield zero results, complete with automated reset triggers.

### 3. Progressive Disclosure Design Ethos (No UI-Vapor/Slop)
Consistent with true digital craftsmanship, YOMU avoids visual clutter and pseudo-intellectual telemetry:
* Complex variables are managed automatically under the hood using verified default values.
* Highly detailed logs and configurations are kept cleanly out of view behind functional side drawers, command triggers, or accordion toggles.
* Zero fake server container labels or diagnostic text lines are printed in marginal zones, maintaining clean layouts and high content-to-chrome ratios.

---

## 🛠️ Technology Stack

* **Frontend Engine:** React 19 + TypeScript (strictly typed, fully modular interfaces).
* **Styling Ecosystem:** Tailwind CSS 4.0 using a modern `@import` engine with high-contrast system colors.
* **Client State Management:** Zustand Store hooks coupled with persistent browser state.
* **Layout Motion Systems:** Framer Motion (`motion/react`) handling high-framerate panels, tour popups, and route transition effects.
* **Icons & Assets:** Vector glyph definitions imported natively from `lucide-react`.
* **Backend Shell:** Express API controller served via `vite` / `tsx`.

---

## 📂 Project Structure

```bash
├── README.md               # Dynamic workspace documentation
├── package.json            # Node project configuration and lifecycle scripts
├── tsconfig.json           # Type resolution guidelines and compilation rules
├── vite.config.ts          # Build configuration and React plugin mounts
├── server.ts               # Custom server backend supporting dev/production builds
├── src/
│   ├── App.tsx             # Main routing registry, global modal portals, and layouts
│   ├── main.tsx            # Node mounting entrypoint
│   ├── index.css           # Global custom theme tokens and tailwind imports
│   ├── types.ts            # Centralized TypeScript definitions for manga assets
│   ├── components/         # Modular user interface components
│   │   ├── Dashboard.tsx   # Curated library core displaying repository units
│   │   ├── Sidebar.tsx     # Navigation mesh with dual-persona trigger controls
│   │   ├── SettingsView.tsx# Workspace options, print adjustments, and onboarding toggles
│   │   ├── OnboardingTour.tsx# Interactive step-by-step tutorial overlays
│   │   └── ...             # Support modals (Confirmation modals, drawers, palettes)
│   ├── hooks/
│   │   └── useTourStepper.ts# Stepper computation mechanisms and bounding-rect caches
│   └── lib/
│       ├── store.ts        # Dynamic application state managed via Zustand
│       └── utils.ts        # Layout styling helpers
```

---

## ⚙️ Developer Installation & Execution Guide

Follow these instructions to quickly deploy an isolated local development instance:

### 1. Clone & Setup Workspace
Navigate into your installation folder and install dependencies:
```bash
npm install
```

### 2. Configure Environment Variables
Copy the template variables file to your primary local configuration:
```bash
cp .env.example .env
```

### 3. Run Development Server
Launches the concurrent Express + Vite development environment on Port `3000`:
```bash
npm run dev
```

### 4. Build for Production
Compiles the client-side SPA bundle and compiles the supporting files into optimized production footprints:
```bash
npm run build
```

---

## ⌨️ Shortcut Sheets & Command Palettes

Open the central global workspace listener anywhere using:
* `CMD/CTRL + K` — Activates the Command Palette interface.

**Contextual Shortcuts Available:**
* `T` `G` — Instantly re-initialize the guided onboarding tour.
* `C` `V` — Mounts and displays your Character Cast Voice synthesis roster drawer.
