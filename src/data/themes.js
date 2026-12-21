/* Colours, all sampled from the TechQIVIK logo pack:
   navy #011538, royal #00367a, electric blue #006fd0, cyan #0dc5fa, chrome #d4dce3.

   light -> the page body
   navy  -> the hero, the menu while it sits over the hero, and the footer
   scene -> the 3D logo edge, silk and sparks in the hero */
export const THEME = {
  light: {
    page: '#eef3f9', bg: '#ffffff', panel: '#f3f7fc', ink: '#011538', mute: '#45546f', line: '#d6e0ec',
    accent: '#0062c9', btn: '#0062c9', 'btn-ink': '#ffffff', mark: '#eef3f9', halo: '#ffffff',
    deep: '#011538', 'deep-2': '#00367a', 'deep-ink': '#f2f9ff', 'deep-mute': '#a9c1de', glow: '#0dc5fa',
  },
  navy: {
    page: '#000b20', bg: '#011538', panel: '#06224f', ink: '#f2f9ff', mute: '#a9bfdc', line: '#1d3b6c',
    accent: '#3fd2fc', btn: '#0a6fe0', 'btn-ink': '#ffffff', mark: '#07234f', halo: '#004aa3',
    deep: '#003a82', 'deep-2': '#0455b0', 'deep-ink': '#f2f9ff', 'deep-mute': '#c2daf6', glow: '#76e0fc',
  },
  scene: { edge: '#c7d4e2', silkA: '#00367a', silkB: '#006fd0', silkC: '#0dc5fa', spark: '#76e0fc' },
};

/* CSS for the navy areas, generated from the values above. */
export const navyCss = `.on-navy{${Object.entries(THEME.navy).map(([k, v]) => `--${k}:${v}`).join(';')};color:var(--ink);color-scheme:dark}`;
