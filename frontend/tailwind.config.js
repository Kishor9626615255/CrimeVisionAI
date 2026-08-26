/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ops: {
          bg: "#0B0F19",       // Deep navy command background
          card: "#111827",     // SOC panel charcoal
          surface: "#1F2937",  // Elevated surface
          border: "#374151",   // Border line
          subtle: "#4B5563",   // Muted border
          hover: "#1E293B",    // Hover state
          glow: "rgba(59, 130, 246, 0.15)"
        },
        risk: {
          high: "#EF4444",     // Neon Red
          highBg: "rgba(239, 68, 68, 0.12)",
          highBorder: "rgba(239, 68, 68, 0.35)",
          med: "#F59E0B",      // Amber
          medBg: "rgba(245, 158, 11, 0.12)",
          medBorder: "rgba(245, 158, 11, 0.35)",
          low: "#06B6D4",      // Cyan / Teal
          lowBg: "rgba(6, 182, 212, 0.12)",
          lowBorder: "rgba(6, 182, 212, 0.35)",
          safe: "#10B981"      // Emerald
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace']
      },
      animation: {
        'pulse-glow': 'pulseGlow 2.5s infinite',
        'radar-sweep': 'radarSweep 4s linear infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.6', transform: 'scale(1.04)' },
        },
        radarSweep: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        }
      }
    },
  },
  plugins: [],
}
