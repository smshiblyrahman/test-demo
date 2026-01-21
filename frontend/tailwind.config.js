/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        mood: {
          happy: '#FCD34D',
          sad: '#60A5FA',
          energetic: '#F87171',
          calm: '#34D399',
          tense: '#A78BFA',
          romantic: '#F472B6',
          dark: '#4B5563',
          uplifting: '#FBBF24',
        },
      },
    },
  },
  plugins: [],
}
