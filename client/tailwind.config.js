export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      boxShadow: {
        soft: "0 20px 50px rgba(15, 23, 42, 0.08)"
      },
      keyframes: {
        "shrink-bar": {
          "0%":   { width: "100%" },
          "100%": { width: "0%"   }
        }
      },
      animation: {
        "shrink-bar": "shrink-bar linear forwards"
      }
    }
  },
  plugins: []
};
