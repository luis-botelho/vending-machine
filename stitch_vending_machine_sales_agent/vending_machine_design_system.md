---
name: "Vending Machine Design System"
description: "High-clarity, autonomous B2B sales cockpit design system with deep jade primary, crisp white surfaces, and tabular precision."
---

## Overview

Vending Machine is an autonomous B2B outbound sales platform where founders and sales leaders configure their company DNA, connect their calendar and messaging channels, and supervise an AI agent that prospects, converses, and books qualified meetings. The interface feels like a calm, high-precision operational cockpit: clean white and soft-sage surfaces, authoritative deep jade actions, crisp 1px structural borders, and tabular metrics that make pipeline health and agent activity readable at a glance.

We design for **Desktop-first (1280px+)** web workflows with responsive collapse to smaller viewports, using **Corporate / Modern Minimalism** with **Low-contrast outlines** and **Tonal layers** rather than heavy drop shadows.

## Colors

The palette anchors on a deep jade green (`#005444` / `#0D6E5B`) that evokes revenue momentum and autonomous reliability, set against cool-neutral off-white surfaces (`#F7FAF7` and `#FFFFFF`) with high-legibility charcoal ink (`#181C1B`). Warm terracotta (`#773629`) serves as the tertiary accent for objections, manual takeover highlights, and attention states. Status colors (`success`, `warning`, `error`) are strictly reserved for agent state, channel connection status, and pipeline outcomes.

```yaml
colors:
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  light:
    primary: "#005444"
    on-primary: "#FFFFFF"
    primary-container: "#0D6E5B"
    on-primary-container: "#9AEDD5"
    secondary: "#47645B"
    on-secondary: "#FFFFFF"
    secondary-container: "#C9EADE"
    on-secondary-container: "#4D6A61"
    tertiary: "#773629"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#944D3E"
    on-tertiary-container: "#FFD3CA"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F7FAF7"
    on-background: "#181C1B"
    surface: "#F7FAF7"
    surface-dim: "#D7DBD8"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F1F4F1"
    surface-container: "#EBEFEB"
    surface-container-high: "#E5E9E6"
    surface-container-highest: "#E0E3E0"
    on-surface: "#181C1B"
    surface-variant: "#DAE5E0"
    on-surface-variant: "#3E4945"
    outline: "#6F7975"
    outline-variant: "#BEC9C4"
    inverse-surface: "#2D312F"
    inverse-on-surface: "#EEF2EE"
    inverse-primary: "#84D6BF"
  dark:
    primary: "#84D6BF"
    on-primary: "#00382D"
    primary-container: "#0D6E5B"
    on-primary-container: "#9AEDD5"
    secondary: "#ADCDC2"
    on-secondary: "#18362E"
    secondary-container: "#324F46"
    on-secondary-container: "#9FBFB4"
    tertiary: "#FFB4A4"
    on-tertiary: "#571E12"
    tertiary-container: "#944D3E"
    on-tertiary-container: "#FFD3CA"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#101413"
    on-background: "#E0E3E0"
    surface: "#101413"
    surface-dim: "#101413"
    surface-bright: "#363A38"
    surface-container-lowest: "#0B0F0E"
    surface-container-low: "#181C1B"
    surface-container: "#1C201F"
    surface-container-high: "#272B29"
    surface-container-highest: "#313634"
    on-surface: "#E0E3E0"
    surface-variant: "#3E4945"
    on-surface-variant: "#BEC9C4"
    outline: "#88938E"
    outline-variant: "#3E4945"
    inverse-surface: "#E0E3E0"
    inverse-on-surface: "#2D312F"
    inverse-primary: "#056B58"
```

## Typography

**Alata** brings crisp geometric authority to page titles and KPI figures, **Instrument Sans** delivers high-x-height legibility for forms, Kanban cards, and chat transcripts, and **Spline Sans Mono** handles structured context keys (`COMPANY_CONTEXT.md`), API endpoints, and timestamps.

```yaml
typography:
  display-lg:
    fontFamily: "Alata"
    fontSize: 36px
    fontWeight: 400
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Alata"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Alata"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Alata"
    fontSize: 22px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Alata"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a **Persistent Left Sidebar + Fluid Main Workspace** shell on desktop (`1280px+`), with a 240px navigation rail and a 12-column fluid content area bounded to `max-w-7xl`. A strict 4px/8px base rhythm keeps cards, form fields, and Kanban columns aligned. On smaller screens (`< 1024px`), the sidebar collapses into a top bar drawer and multi-column grids stack into single columns.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

We use **Tonal layers** paired with **Low-contrast 1px outlines** (`outline-variant`) rather than heavy drop shadows. The app canvas sits on `surface` (`#F7FAF7`), cards and panels sit on `surface-container-lowest` (`#FFFFFF`) with a crisp 1px border, and secondary/grouped areas (like Kanban columns or code previews) sit on `surface-container-low` (`#F1F4F1`). Modals and slide-over drawers use a subtle ambient shadow and backdrop scrim.

## Shapes

Corner radii are disciplined and technical: inputs and buttons use `8px` (`DEFAULT`), cards and Kanban columns use `12px` (`md`), modals and featured control panels use `16px` (`lg`), and status pills/avatars use `full`. Nested elements step down in radius (e.g., an `8px` button inside a `12px` card).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, purposeful, and never decorative. Button hovers, toggle switches, and card selections respond in `100ms` so the cockpit feels immediate. Drawers, Kanban detail panels, and modal sheets enter smoothly over `220ms` with a decelerating curve and exit in `150ms`.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Direct, confident, and practical in Brazilian Portuguese (PT-BR). Speak to business owners and sales leads without AI hype ("Ativar Agente", "Assumir Conversa", "Resumo Pré-Call") rather than buzzwords.
- **Capitalisation:** Sentence case for headings and descriptions; Title Case for primary navigation items and status badges.
- **Terminology:** Consistently use **Agente** (not "bot" or "robô"), **Lead** (not "contato" or "prospect"), **DNA da Empresa** (for the onboarding context), and **Reunião Marcada** (for booked calls).
- **Button & action labels:** Always verb-first ("Conectar Google Calendar", "Salvar DNA da Empresa", "Pausar Agente", "Assumir Chat").
- **Numbers & dates:** Brazilian format (`R$ 12.500`, `09:00 – 18:00`, `29 nov, 14:30`) with `tabular-nums` on all metrics, quotas, and timestamps.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
