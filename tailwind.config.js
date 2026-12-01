/** @type {import('tailwindcss').Config} */
// SmartTech design tokens. Every page uses these names, so the look stays consistent
// (HCI: consistency & standards). Change a colour here and the whole site follows.
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Ink Plum: text and dark surfaces (top bar, footer, admin sidebar)
        ink: {
          DEFAULT: 'rgb(29 21 48 / <alpha-value>)',
          soft: 'rgb(42 33 66 / <alpha-value>)',
          muted: 'rgb(93 88 107 / <alpha-value>)',
          faint: 'rgb(140 135 154 / <alpha-value>)',
        },
        // Volt Violet: primary actions, focus rings, selected states
        volt: {
          50: 'rgb(243 240 255 / <alpha-value>)',
          100: 'rgb(230 224 255 / <alpha-value>)',
          200: 'rgb(205 193 255 / <alpha-value>)',
          300: 'rgb(169 147 255 / <alpha-value>)',
          400: 'rgb(138 108 255 / <alpha-value>)',
          DEFAULT: 'rgb(107 70 255 / <alpha-value>)',
          600: 'rgb(90 53 240 / <alpha-value>)',
          700: 'rgb(74 39 204 / <alpha-value>)',
        },
        // Mist: behind product photos and page sections
        mist: {
          DEFAULT: 'rgb(243 242 247 / <alpha-value>)',
          deep: 'rgb(233 231 240 / <alpha-value>)',
        },
        line: 'rgb(230 228 238 / <alpha-value>)',
        ok: { DEFAULT: 'rgb(19 138 94 / <alpha-value>)', soft: 'rgb(227 245 236 / <alpha-value>)' },
        warn: { DEFAULT: 'rgb(166 90 0 / <alpha-value>)', soft: 'rgb(255 242 223 / <alpha-value>)' },
        bad: { DEFAULT: 'rgb(217 58 63 / <alpha-value>)', soft: 'rgb(253 234 234 / <alpha-value>)' },
        info: { DEFAULT: 'rgb(37 99 201 / <alpha-value>)', soft: 'rgb(231 239 252 / <alpha-value>)' },
      },
      fontFamily: {
        sans: ['"Manrope Variable"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Bricolage Grotesque Variable"', '"Manrope Variable"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // type scale (ratio ~1.25)
        hero: ['clamp(2.75rem, 6.2vw, 5.75rem)', { lineHeight: '0.95', letterSpacing: '-0.035em' }],
        display: ['clamp(2rem, 3.6vw, 3rem)', { lineHeight: '1.05', letterSpacing: '-0.025em' }],
      },
      borderRadius: {
        // radius hierarchy: panels > wells > inputs > chips
        panel: '28px',
        well: '20px',
        field: '14px',
        chip: '8px',
      },
      boxShadow: {
        lift: '0 18px 40px -18px rgba(29, 21, 48, 0.28)',
        pop: '0 12px 32px -8px rgba(29, 21, 48, 0.22), 0 2px 6px rgba(29, 21, 48, 0.06)',
        ring: '0 0 0 4px rgba(107, 70, 255, 0.18)',
      },
      // Tailwind 3.3 only ships 5/10/20/25...; these extra steps are used across the UI
      opacity: { 15: '0.15', 35: '0.35', 45: '0.45', 55: '0.55', 65: '0.65', 85: '0.85' },
      maxWidth: {
        shell: '1320px',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
        'slide-in': 'slide-in .6s cubic-bezier(.2,.7,.2,1) both',
        'pop-in': 'pop-in .18s ease-out both',
      },
    },
  },
  plugins: [],
}
