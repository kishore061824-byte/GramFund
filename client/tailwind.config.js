/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'gov-green': '#2e7d32',
                'gov-light': '#e8f5e9',
                'gov-blue': '#1565c0',
            }
        },
    },
    plugins: [],
}
