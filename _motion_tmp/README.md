# BTLbro neighbourhood motion

Open BTLbro.html in a modern browser with hardware acceleration enabled. The animation starts automatically and loops every 16.5 seconds. The illustrative city uses no location data or APIs. There is no audio.

## React integration

Copy MarketingDiscoveryMotion.jsx, motion.css and city.js together. Install three@0.170.0 gsap@3 @fontsource/manrope in your React project. Import MarketingDiscoveryMotion and mount <MarketingDiscoveryMotion /> inside the existing right column. The component uses the column width to set a square aspect ratio. To match a different form height, pass a className with a definite height and width on the root. Keep the form on the left on desktop and above the animation on mobile. The directional arrow is hidden at 650px viewport width and below. If using Next App Router, use a client component boundary.

For a reversible integration keep the original right column in version control and replace only that component. No existing app code or services are included here. Users requesting reduced motion or without WebGL see the final message. The previewTime prop in seconds is for inspecting still frames and should be omitted during playback.

## Rebuild
Run npm ci then npm run build. Open BTLbro.html locally. For a still frame use BTLbro.html?time=4.5. Use npm run check for ESLint and TypeScript JS checks.
