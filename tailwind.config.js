/** @type {import('tailwindcss').Config} */
module.exports = {
  "content": [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  "theme": {
    "extend": {
      "backgroundImage": {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      "colors": {
        'primary-accent': '#00BFFF',
        'secondary-accent': '#FF7F50',
        'background-light': '#F7F8FC',
        'card-background': '#E0E5EC',
        'text-charcoal': '#333333',
        'text-medium-grey': '#666666',
      },
      "boxShadow": {
        'blue-soft': '0 0px 15px -3px var(--tw-shadow-color)', // Custom shadow for soft glow
        'blue-neon-glow': '0 0 15px rgba(0, 191, 255, 0.6), 0 0 25px rgba(0, 191, 255, 0.4)',
      }
    },
    "plugins": []
  }
}