/**
 * Text colors and highlights offered in the post editor (TextStateFeature).
 * Shared with the site renderer (src/components/blog/PostRichText.jsx) so a
 * color picked in the admin renders the same on the page.
 */
export const TEXT_STATES = {
  color: {
    yellow: { label: "Hive yellow", css: { color: "#facc15" } },
    white: { label: "White", css: { color: "#f8fafc" } },
    muted: { label: "Muted", css: { color: "#94a3b8" } },
    green: { label: "Green", css: { color: "#4ade80" } },
    red: { label: "Red", css: { color: "#f87171" } },
    blue: { label: "Blue", css: { color: "#60a5fa" } },
  },
  highlight: {
    yellow: { label: "Yellow highlight", css: { "background-color": "rgba(250,204,21,.25)" } },
    blue: { label: "Blue highlight", css: { "background-color": "rgba(96,165,250,.25)" } },
  },
};
