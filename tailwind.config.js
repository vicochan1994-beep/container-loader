/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                brand: {
                    blue: '#4285f4', // Standard clean blue
                    dark: '#2a3b5c', // Dark slate for buttons
                    green: '#38b282', // Active stepper green
                    lightbg: '#f8f9fa', // Main area bg
                }
            }
        },
    },
    plugins: [],
}
