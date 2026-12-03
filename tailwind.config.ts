import type {Config} from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        sans: ['var(--font-sans)', 'sans-serif'],
      },
      colors: {
        ink: {
          950: '#0b0812',
          900: '#130e1e',
          800: '#1c152b',
        },
        crimson: {
          dark: '#200122',
          bright: '#6f0000',
        },
        bridge: {
          blue: '#4568dc',
          violet: '#b06ab3',
        },
        vital: {
          teal: '#43c6ac',
          midnight: '#191654',
        },
        gratitude: {
          rose: '#ffafbd',
          peach: '#ffc3a0',
          ink: '#1a1025',
        },
        assist: {
          sky: '#3494e6',
          magenta: '#ec6ead',
        },
      },
      backgroundImage: {
        'gradient-crimson': 'linear-gradient(135deg, #200122 0%, #6f0000 100%)',
        'gradient-bridge': 'linear-gradient(135deg, #4568dc 0%, #b06ab3 100%)',
        'gradient-vital': 'linear-gradient(135deg, #43c6ac 0%, #191654 100%)',
        'gradient-gratitude': 'linear-gradient(135deg, #ffafbd 0%, #ffc3a0 100%)',
        'gradient-assist': 'linear-gradient(135deg, #3494e6 0%, #ec6ead 100%)',
      },
    },
  },
  plugins: [],
};

export default config;
