/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        clear: {
          green: '#21834A',
          greenHover: '#1B6E3E',
          soft: '#E5F4E8',
          bg: '#F8FAF8',
          text: '#26372B',
          muted: '#526356',
          border: '#DCE6DF',
          // NeuroSleep Dark Theme Tokens
          darkBg: '#070D1B',
          darkBgSecondary: '#0B1426',
          darkCard: '#101B30',
          darkElevated: '#14223A',
          darkBorder: '#1E2C48',
          darkText: '#F8FAFC',
          darkMuted: '#A8B5C8',
        },
        neuro: {
          bg: '#070D1B',
          bgSecondary: '#0B1426',
          card: '#101B30',
          elevated: '#14223A',
          border: '#1E2C48',
          green: '#22C55E',
          cyan: '#06B6D4',
          purple: '#A855F7',
          blue: '#3B82F6',
          amber: '#F59E0B',
          text: '#F8FAFC',
          muted: '#A8B5C8',
        },
        eco: {
          50: '#F2F9F4',
          100: '#E5F4E8',
          200: '#C5E6CD',
          300: '#94D1A5',
          400: '#5BB579',
          500: '#2E9B5B',
          600: '#21834A',
          700: '#1B6E3E',
          800: '#165832',
          900: '#124729',
        }
      },
      boxShadow: {
        'glow-green': '0 0 25px -4px rgba(34, 197, 94, 0.35)',
        'glow-cyan': '0 0 25px -4px rgba(6, 182, 212, 0.35)',
        'glow-blue': '0 0 25px -4px rgba(59, 130, 246, 0.35)',
        'glow-amber': '0 0 25px -4px rgba(245, 158, 11, 0.35)',
        'glow-rose': '0 0 25px -4px rgba(244, 63, 94, 0.35)',
        'glow-purple': '0 0 25px -4px rgba(168, 85, 247, 0.35)',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        scanPulse: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.9' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        }
      },
      animation: {
        shimmer: 'shimmer 2.2s infinite',
        scanPulse: 'scanPulse 3s ease-in-out infinite',
        floatSlow: 'floatSlow 6s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}
