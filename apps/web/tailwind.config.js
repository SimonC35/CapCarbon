/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Core neobrutalist palette
        ink: '#0a0a0a',
        chalk: '#f5f0e8',
        // Capgemini brand colors
        capgemini: {
          blue: '#0070AD',      // Primary Capgemini Blue
          vibrant: '#17ABDA',   // Vibrant Blue
          dark: '#004B73',      // Darker variant
          light: '#A3D9F2',     // Lighter variant
          sky: '#E6F5FC',       // Very light blue
        },
        // Legacy colors for backwards compatibility
        lime: '#c8f04a',
        coral: '#ff6b4a',
        sky: '#17ABDA',         // Updated to Capgemini Vibrant Blue
        violet: '#0070AD',      // Updated to Capgemini Blue
        // Carbon-specific semantic (adapted to Capgemini palette)
        carbon: {
          low: '#A3D9F2',       // Light blue for low carbon
          mid: '#17ABDA',       // Vibrant blue for medium carbon
          high: '#0070AD',      // Capgemini blue for high carbon
        },
        // Impact intensity traffic-light system
        impact: {
          low:      '#10b981',  // Emerald — faible
          medium:   '#eab308',  // Amber  — modéré
          high:     '#f97316',  // Orange — élevé
          critical: '#ef4444',  // Red    — critique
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
        'brutal-capgemini': '4px 4px 0px 0px #0070AD',
        'brutal-vibrant': '4px 4px 0px 0px #17ABDA',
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
