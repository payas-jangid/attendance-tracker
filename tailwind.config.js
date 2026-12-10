/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        "sans-reg": ["sans-regular"],
        "sans-med": ["sans-medium"],
        "sans-semi": ["sans-semibold"],
        "sans-bold": ["sans-bold"],
        "sans-extra": ["sans-extrabold"],
        "sans-light": ["sans-light"],
        "display-reg": ["display-regular"],
        "display-med": ["display-medium"],
        "display-semi": ["display-semibold"],
        "display-bold": ["display-bold"],
        "mono-reg": ["mono-regular"],
        "mono-med": ["mono-medium"],
        "mono-semi": ["mono-semibold"],
        "mono-bold": ["mono-bold"],
      },
    },
  },
  plugins: [],
};
