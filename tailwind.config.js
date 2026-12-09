/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      // Brand palette. Values live in app/tokens.css as CSS variables; "<alpha-value>" keeps opacity utilities (bg-pg-primary/10) working.
      colors: {
        "pg-primary": "rgb(var(--pg-primary-rgb) / <alpha-value>)",
        "pg-primary-dark": "rgb(var(--pg-primary-dark-rgb) / <alpha-value>)",
        "pg-secondary": "rgb(var(--pg-secondary-rgb) / <alpha-value>)",
        "pg-secondary-ink": "rgb(var(--pg-secondary-ink-rgb) / <alpha-value>)",
        "pg-sky": "rgb(var(--pg-sky-rgb) / <alpha-value>)",
        "pg-sky-soft": "rgb(var(--pg-sky-soft-rgb) / <alpha-value>)",
        "pg-accent": "rgb(var(--pg-accent-rgb) / <alpha-value>)",
        "pg-accent-dark": "rgb(var(--pg-accent-dark-rgb) / <alpha-value>)",
        "pg-accent-ink": "rgb(var(--pg-accent-ink-rgb) / <alpha-value>)",
        "pg-accent-soft": "rgb(var(--pg-accent-soft-rgb) / <alpha-value>)",
        "pg-bg": "rgb(var(--pg-bg-rgb) / <alpha-value>)",
        "pg-bg-soft": "rgb(var(--pg-bg-soft-rgb) / <alpha-value>)",
        "pg-navy": "rgb(var(--pg-navy-rgb) / <alpha-value>)",
        "pg-night": "rgb(var(--pg-night-rgb) / <alpha-value>)",
        "pg-cyan": "rgb(var(--pg-cyan-rgb) / <alpha-value>)",
        "pg-ink": "rgb(var(--pg-ink-rgb) / <alpha-value>)",
        "pg-muted": "rgb(var(--pg-muted-rgb) / <alpha-value>)",
        "pg-border": "rgb(var(--pg-border-rgb) / <alpha-value>)",
      },
      boxShadow: {
        "pg-sm": "var(--pg-shadow-sm)", "pg-md": "var(--pg-shadow-md)", "pg-lg": "var(--pg-shadow-lg)",
        "pg-primary": "var(--pg-shadow-primary)", "pg-accent": "var(--pg-shadow-accent)",
      },
      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        display: ["Manrope", "sans-serif"],
        mono: ["DM Mono", "monospace"],
      },
    },
  },
  plugins: [require("@tailwindcss/container-queries")],
};
