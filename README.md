A React code component built for Framer that fetches live course data from an external API and renders it as a responsive grid of cards.

It calls two endpoints — one for course data, one for the user's country code — and handles all API states (loading, error, empty results) gracefully. Prices are dynamically formatted based on the detected country (INR or USD). The grid adjusts from 3 columns on desktop to 2 on tablet and 1 on mobile.
