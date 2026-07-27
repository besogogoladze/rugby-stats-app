/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  corePlugins: {
    preflight: false, // avoid clashing with Ant Design's base styles
  },
  theme: {
    extend: {},
  },
  plugins: [],
};
