/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}', // This path is now correct
  ],
  theme: {
    extend: {
      backgroundImage: {
        'futuristic-city': "url('https://images.pexels.com/photos/169677/pexels-photo-169677.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1')",
      },
      boxShadow: {
        'neon-purple': '0 0 15px 5px rgba(168, 85, 247, 0.4), 0 0 5px 1px rgba(168, 85, 247, 0.3)',
      }
    },
  },
  plugins: [],
}