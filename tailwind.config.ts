import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // luxe palette — gold-on-charcoal fine dining
        espresso: { 950: "#0E0B09", 900: "#141019", 800: "#1A1512", 700: "#241C17" },
        charcoal: { 950: "#150F0C", 900: "#1C1512", 800: "#241A15", 700: "#33251D" },
        gold: { 300: "#E4CB8E", 400: "#D9B86A", 500: "#C8A24C", 600: "#A9863A" },
        cream: { 50: "#FBF6EC", 100: "#F4EDE0", 200: "#E8DCC7" },
        copper: { 400: "#C46A3E", 500: "#B5542E", 600: "#933F1F" },
        wine: { 700: "#5A2028", 800: "#431820" },
        ink: { 900: "#241A15", 500: "#7A6A5D", 300: "#B7A99C" },
        // legacy tokens — order/checkout/admin/rider pages still reference these
        paper: { 50: "#F6F0E4", 100: "#EFE7D6", 200: "#E4D9C2" },
        chili: { 50: "#FCE9E3", 400: "#F25436", 500: "#E23A19", 600: "#C22E12" },
        lime: { 300: "#CBE86A", 400: "#B7DE3C", 500: "#9BC42A" },
        ember: { 50: "#FFEDE3", 400: "#FF7A45", 500: "#FF5A1F", 600: "#E1450F" },
        broth: { 50: "#FFF8F0", 100: "#FBEEE0" },
        herb: { 500: "#4C7A3E", 600: "#3C6230" },
        brand: { DEFAULT: "#FF5A1F", dark: "#E1450F", light: "#FFEDE3" },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-ticket)"],
      },
      keyframes: {
        rise: {
          "0%": { transform: "translateY(0) scale(1)", opacity: "0.45" },
          "60%": { opacity: "0.25" },
          "100%": { transform: "translateY(-70px) scale(1.6) translateX(8px)", opacity: "0" },
        },
        sizzle: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-2px)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(28px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(200,162,76,0)" },
          "50%": { boxShadow: "0 0 24px 2px rgba(200,162,76,0.28)" },
        },
      },
      animation: {
        rise: "rise 4s ease-in-out infinite",
        sizzle: "sizzle 1.8s ease-in-out infinite",
        marquee: "marquee 22s linear infinite",
        "fade-up": "fadeUp 0.8s cubic-bezier(0.2,0.7,0.2,1) both",
        shimmer: "shimmer 6s linear infinite",
        float: "float 5s ease-in-out infinite",
        "glow-pulse": "glowPulse 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
