/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg:         '#08090e',
        surface:    '#0e0f18',
        card:       '#13141f',
        card2:      '#181928',
        border:     '#1e2035',
        border2:    '#252640',
        blue:       '#2563ff',
        'blue-light': '#4d84ff',
        muted:      '#5a5d7a',
        muted2:     '#3a3c55',
        green:      '#00e5a0',
        red:        '#ff4d6d',
        'text-main': '#e8eaf8',
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        dm:   ['DM Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
