import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "var(--color-bg)",
        ink: "var(--color-text)",
        moon: "var(--color-moon-gray)",
        "ink-2": "var(--color-dark-gray)",
        mid: "var(--color-mid-gray)",
        rule: "var(--color-light-gray)",
        accent: "var(--color-accent)",
        success: "var(--color-success)",
        warning: "var(--color-warning)",
        error: "var(--color-error)",
        neutral: "var(--color-neutral)",
        info: "var(--color-info)",
      },
      fontFamily: {
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
        sans: ["var(--font-geist-sans)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        serif: ["Georgia", "Times New Roman", "Times", "serif"],
      },
      letterSpacing: {
        tightish: "-0.02em",
        bodyish: "0.01em",
        navish: "0.05em",
        heroish: "0.08em",
      },
      maxWidth: {
        prose: "720px",
        shell: "1440px",
      },
      spacing: {
        section: "120px",
        block: "48px",
      },
      transitionDuration: {
        brand: "150ms",
      },
    },
  },
  plugins: [],
};

export default config;
