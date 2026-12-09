# UI/UX Pro Max — Design Intelligence & Design System Generator Plugin

Packages [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (`v2.15.0`, pinned commit `9ea32acb021f`, MIT) as a standalone Google Antigravity plugin with zero external dependencies (pure Python 3 stdlib).

## What Is Included

- **1 Skill (`skills/ui-ux-pro-max/SKILL.md`)** + 2 on-demand references (`references/quick-reference.md`, `references/pro-rules.md`):
  - Full design-system generation (`--design-system`), Master + page-override persistence (`--persist --output-dir`), W3C DTCG JSON / CSS custom-property token export (`--tokens dtcg|css`), static HTML preview rendering (`--preview`), design dials (`--variance`, `--motion`, `--density`), RTL filtering (`--rtl`), and targeted domain/stack search.
- **Local Searchable Design Database (`skills/ui-ux-pro-max/data/`)**:
  - 80 searchable UI styles (51 active), 194 product palettes & reasoning rules, 74 font pairings, 141 UX guidelines, 105 curated icons, 20 GSAP animation presets, 25 chart types, and **23 stack playbooks** (`react`, `nextjs`, `vue`, `nuxtjs`, `nuxt-ui`, `svelte`, `astro`, `angular`, `laravel`, `swiftui`, `react-native`, `flutter`, `jetpack-compose`, `html-tailwind`, `shadcn`, `threejs`, `javafx`, `wpf`, `winui`, `avalonia`, `uno`, `uwp`, `pyside6-qss`).
- **Zero-Dependency Python 3 CLI (`skills/ui-ux-pro-max/scripts/`)**:
  - `search.py`, `core.py`, `design_system.py`, `preview.py`, `reasoning_contract.py`, `validate_data.py`.

## Quick CLI Usage

```bash
# Generate a tailored design system + CSS tokens
python ~/.gemini/config/plugins/ui-ux-pro-max/skills/ui-ux-pro-max/scripts/search.py \
  "fintech SaaS analytics dashboard" --design-system --tokens css -p "PulseMetrics"

# Targeted UX / accessibility domain query
python ~/.gemini/config/plugins/ui-ux-pro-max/skills/ui-ux-pro-max/scripts/search.py \
  "error summary validation" --domain ux

# Stack-specific best practices
python ~/.gemini/config/plugins/ui-ux-pro-max/skills/ui-ux-pro-max/scripts/search.py \
  "suspense streaming bundle" --stack nextjs
```

## Licensing

Upstream `nextlevelbuilder/ui-ux-pro-max-skill` is licensed under the **MIT License** (`LICENSE`). Packaged as a standalone companion plugin separate from REA's MIT core.
