/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#000000',
                text: '#E5E5E5',
            },
            fontFamily: {
                heading: ['"Cairo"', 'sans-serif'],
                sans: ['"Cairo"', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
