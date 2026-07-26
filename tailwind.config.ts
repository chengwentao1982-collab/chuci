import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        magic: {
          sky: '#2db7ff',
          blue: '#2563eb',
          deep: '#173d8f',
          mint: '#72f2c7',
          forest: '#1ea672',
          parchment: '#fff1c7',
          parchmentDark: '#c58b46',
          gold: '#ffd76a',
          ruby: '#ff5b7d',
          violet: '#9867ff',
        },
      },
      fontFamily: {
        display: ['"Trebuchet MS"', '"Microsoft YaHei"', 'ui-sans-serif', 'system-ui'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(114, 242, 199, .55)',
        gold: '0 0 18px rgba(255, 215, 106, .65)',
        ruby: '0 0 24px rgba(255, 91, 125, .6)',
      },
      backgroundImage: {
        'academy-gradient': 'radial-gradient(circle at 20% 10%, rgba(255,255,255,.65), transparent 28%), radial-gradient(circle at 85% 12%, rgba(114,242,199,.45), transparent 24%), linear-gradient(160deg, #2db7ff 0%, #27c48d 48%, #173d8f 100%)',
        'parchment-texture': 'linear-gradient(135deg, rgba(255,247,216,.95), rgba(255,225,156,.95)), radial-gradient(circle at 20% 30%, rgba(197,139,70,.18), transparent 30%)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '.35', transform: 'scale(.8) rotate(0deg)' },
          '50%': { opacity: '1', transform: 'scale(1.15) rotate(16deg)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 14px rgba(255,215,106,.42)' },
          '50%': { boxShadow: '0 0 28px rgba(255,215,106,.9)' },
        },
      },
      animation: {
        float: 'float 3.8s ease-in-out infinite',
        twinkle: 'twinkle 2.2s ease-in-out infinite',
        pulseGlow: 'pulseGlow 2.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
