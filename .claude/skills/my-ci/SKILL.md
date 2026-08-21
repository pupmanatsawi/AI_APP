---
name: my-ci
description: Apply the house corporate identity (CI) to any app or website - purple brand palette (#4E2E7F primary, #2D1B4E secondary, #8B5CF6 accent) and LINE Seed Sans TH typography. Use whenever building, styling, restyling, or theming UI - web pages, React/Next.js apps, dashboards, landing pages, HTML artifacts, slides - or when asked for "our colors", "brand colors", "CI", "corporate identity", or the house theme. Also use for purple vocabulary flashcards / vocab cards / word cards / flashcard apps, and for the Thai requests "การ์ดคำศัพท์สีม่วง", "การ์ดคำศัพท์", "บัตรคำศัพท์", "แฟลชการ์ด", "ธีมสีม่วง", "สีม่วงของเรา".
---

# My CI — Brand Colors & Typography

Apply this identity to every UI you produce unless the user explicitly asks for different colors or fonts.

## 1. Core tokens

| Role | Hex | RGB | Use for |
|------|-----|-----|---------|
| Primary | `#4E2E7F` | 78, 46, 127 | Main brand color: primary buttons, links, active nav, headers, key icons |
| Secondary | `#2D1B4E` | 45, 27, 78 | Dark surfaces: sidebars, footers, hero backgrounds, dark-mode base, heading text |
| Accent | `#8B5CF6` | 139, 92, 246 | Highlights: focus rings, badges, hover states, charts, CTA gradients, selected state |

Font family: **LINE Seed Sans TH** — all text, Thai and Latin.

Do not invent other brand hues. Neutrals (gray/white/black) and semantic colors (success/warning/error) are allowed; use the scales below.

## 2. Derived scales

Tint/shade ramps derived from the three core colors — use these instead of ad-hoc opacity guesses.

```
primary-50  #F3EFF9   primary-500 #4E2E7F (base)
primary-100 #E5DCF0   primary-600 #422769
primary-200 #C9B8E1   primary-700 #362054
primary-300 #A98FCE   primary-800 #2A183F
primary-400 #7B57A6   primary-900 #1D1029

accent-50  #F5F0FF    accent-500 #8B5CF6 (base)
accent-100 #EDE4FF    accent-600 #7C43F0
accent-200 #D9C6FE    accent-700 #6929D6
accent-300 #BFA0FC    accent-800 #5420A8
accent-400 #A57DF9    accent-900 #3D1878

neutral-50 #FAFAFB  neutral-100 #F4F4F6  neutral-200 #E7E7EB
neutral-300 #CFCFD6  neutral-400 #9C9CA8  neutral-500 #6E6E7C
neutral-600 #4F4F5A  neutral-700 #3A3A43  neutral-800 #26262C  neutral-900 #17171B

success #16A34A   warning #D97706   error #DC2626   info #8B5CF6
```

## 3. Usage rules

- **Contrast:** white text on `#4E2E7F` and `#2D1B4E` passes AA. `#8B5CF6` is too light for white body text — use it on dark surfaces, as a fill, or with `neutral-900`/`primary-900` text on top.
- **Hierarchy:** one primary action per view (primary fill). Secondary actions = outline in primary. Tertiary = text-only in primary.
- **Light theme:** page `#FFFFFF` / `neutral-50`, body text `neutral-800`, headings `secondary`, borders `neutral-200`.
- **Dark theme:** page `secondary` (`#2D1B4E`), cards `primary-800`, body text `neutral-100`, primary action switches to `accent` for contrast.
- **Gradients:** only `primary → accent` (`linear-gradient(135deg, #4E2E7F, #8B5CF6)`). Nothing else.
- **Focus ring:** `0 0 0 3px rgba(139,92,246,.45)` on every interactive element — never remove the outline.
- **Charts (categorical order):** `#4E2E7F, #8B5CF6, #2D1B4E, #A57DF9, #7B57A6, #C9B8E1`.

## 4. Typography

- Family stack (always include fallbacks):
  `'LINE Seed Sans TH', 'LINE Seed Sans', -apple-system, 'Segoe UI', 'Noto Sans Thai', sans-serif`
- Weights: 400 regular body, 700 bold headings, 800 extra-bold for hero/display only.
- Thai text needs breathing room: `line-height: 1.7` for body, `1.3` for headings; avoid `letter-spacing` on Thai (it breaks tone-mark placement).
- Scale: display 40/48px, h1 32px, h2 24px, h3 20px, body 16px, small 14px, caption 12px.
- LINE Seed Sans TH is not on Google Fonts. Either self-host the woff2 files (download from https://seed.line.me) with `@font-face` + `font-display: swap`, or rely on the fallback stack. If self-hosting is not possible in the current environment, use the stack above and say so — never silently substitute a different brand font.

## 5. Drop-in code

Read the file that matches the stack, then apply it:

- `assets/tokens.css` — CSS custom properties, light + dark, `@font-face`, base element styles, button/badge/card/input components.
- `assets/tailwind.md` — Tailwind v4 `@theme` block and v3 `tailwind.config.js` equivalent.

For a plain HTML page or a self-contained artifact, inline the contents of `tokens.css` in a `<style>` tag. For an app, save it as a stylesheet and import it once at the root.

## 6. Checklist before finishing

- [ ] No hardcoded hex outside the token definitions — components reference variables/utility classes.
- [ ] Font stack applied on `body` (or the Tailwind `font-sans` default), fallbacks present.
- [ ] Both light and dark render correctly if the surface supports theming.
- [ ] Visible focus states on all buttons, links, and inputs.
- [ ] Every text/background pair meets AA (4.5:1 body, 3:1 large text).
