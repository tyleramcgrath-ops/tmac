// This app writes plain CSS and needs no PostCSS plugins.
//
// The file has to exist all the same: without it Turbopack walks up the tree
// and finds the REPO ROOT's postcss.config.mjs, which loads
// @tailwindcss/postcss. That resolves locally out of the root's node_modules
// and fails in CI, where each project installs only its own dependencies —
// a green local build and a red one in CI for the same commit.
const config = { plugins: {} }

export default config
