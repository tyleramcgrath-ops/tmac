// This app writes plain CSS: no Tailwind, no PostCSS plugins.
// Without this file the build walks up and finds the repository root's
// postcss.config.mjs, which loads @tailwindcss/postcss — a dependency this
// app does not install, so the build fails when it is deployed on its own.
const config = { plugins: {} }

export default config
