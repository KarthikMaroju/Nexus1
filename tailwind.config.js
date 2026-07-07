/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#12181F",
        canvas: "#F3F5F2",
        primary: {
          DEFAULT: "#0F6B5C",
          dark: "#0B5245",
          light: "#E6F0EE",
        },
        amber: {
          DEFAULT: "#E8A33D",
          light: "#FBEBD2",
        },
        danger: {
          DEFAULT: "#D64545",
          light: "#FBE4E4",
        },
        border: "#E2E5E1",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
