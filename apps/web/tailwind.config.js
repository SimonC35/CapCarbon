/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Core neobrutalist palette
        ink: '#0a0a0a',
        chalk: '#f5f0e8',
        lime: '#c8f04a',
        coral: '#ff6b4a',
        sky: '#4af0ff',
        violet: '#b06aff',
        // Carbon-specific semantic
        carbon: {
          low: '#c8f04a',
          mid: '#ffd04a',
          high: '#ff6b4a',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      borderWidth: {
        3: '3px',
      },
      boxShadow: {
        brutal: '4px 4px 0px 0px #0a0a0a',
        'brutal-lg': '6px 6px 0px 0px #0a0a0a',
        'brutal-sm': '2px 2px 0px 0px #0a0a0a',
        'brutal-lime': '4px 4px 0px 0px #c8f04a',
        'brutal-coral': '4px 4px 0px 0px #ff6b4a',
      },
      animation: {
        'slide-up': 'slideUp 0.3s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
