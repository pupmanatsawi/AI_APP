# My CI — Tailwind setup

## Tailwind v4 (CSS-first)

```css
@import 'tailwindcss';

@theme {
  --color-primary: #4E2E7F;
  --color-primary-50: #F3EFF9;
  --color-primary-100: #E5DCF0;
  --color-primary-200: #C9B8E1;
  --color-primary-300: #A98FCE;
  --color-primary-400: #7B57A6;
  --color-primary-500: #4E2E7F;
  --color-primary-600: #422769;
  --color-primary-700: #362054;
  --color-primary-800: #2A183F;
  --color-primary-900: #1D1029;

  --color-secondary: #2D1B4E;

  --color-accent: #8B5CF6;
  --color-accent-50: #F5F0FF;
  --color-accent-100: #EDE4FF;
  --color-accent-200: #D9C6FE;
  --color-accent-300: #BFA0FC;
  --color-accent-400: #A57DF9;
  --color-accent-500: #8B5CF6;
  --color-accent-600: #7C43F0;
  --color-accent-700: #6929D6;
  --color-accent-800: #5420A8;
  --color-accent-900: #3D1878;

  --font-sans: 'LINE Seed Sans TH', 'LINE Seed Sans', -apple-system,
               'Segoe UI', 'Noto Sans Thai', sans-serif;
}
```

## Tailwind v3 (`tailwind.config.js`)

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,html}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4E2E7F',
          50: '#F3EFF9', 100: '#E5DCF0', 200: '#C9B8E1', 300: '#A98FCE',
          400: '#7B57A6', 500: '#4E2E7F', 600: '#422769', 700: '#362054',
          800: '#2A183F', 900: '#1D1029',
        },
        secondary: { DEFAULT: '#2D1B4E' },
        accent: {
          DEFAULT: '#8B5CF6',
          50: '#F5F0FF', 100: '#EDE4FF', 200: '#D9C6FE', 300: '#BFA0FC',
          400: '#A57DF9', 500: '#8B5CF6', 600: '#7C43F0', 700: '#6929D6',
          800: '#5420A8', 900: '#3D1878',
        },
      },
      fontFamily: {
        sans: ['"LINE Seed Sans TH"', '"LINE Seed Sans"', '-apple-system',
               '"Segoe UI"', '"Noto Sans Thai"', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #4E2E7F, #8B5CF6)',
      },
      lineHeight: { body: '1.7' },
    },
  },
}
```

## Common patterns

```html
<button class="bg-primary text-white font-bold px-5 py-2.5 rounded-lg
               hover:bg-primary-600 focus-visible:ring-3 focus-visible:ring-accent/45">
  บันทึก
</button>

<button class="border border-primary text-primary font-bold px-5 py-2.5 rounded-lg
               hover:bg-primary-50">ยกเลิก</button>

<span class="bg-accent-100 text-accent-800 text-xs font-bold px-2.5 py-0.5 rounded-full">ใหม่</span>

<section class="bg-gradient-brand text-white py-20">...</section>

<aside class="bg-secondary text-neutral-100 min-h-screen">...</aside>
```

Notes:

- `font-sans` is already the CI font — no per-element font class needed.
- Never put white body text on `bg-accent`; use `text-primary-900` or `text-accent-900`.
- Dark mode: `dark:bg-secondary dark:text-neutral-100`, and switch primary CTAs to `dark:bg-accent dark:text-primary-900`.
- Thai body copy: add `leading-body` (1.7) and never use `tracking-*` utilities on Thai text.
