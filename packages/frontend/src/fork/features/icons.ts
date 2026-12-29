/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

function svgDataUri(svg: string): string {
	return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const FORK_FEATURES_BANNER_ICON = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#8b7dff"/><stop offset="1" stop-color="#ff8fd8"/></linearGradient></defs>
  <rect x="6" y="6" width="52" height="52" rx="16" fill="url(#g)"/>
  <path d="M20 30h24v18H20z" fill="#fff" opacity=".95"/>
  <path d="M16 24h32v8H16z" fill="#fff"/>
  <path d="M32 24v24M32 24c-4-7-13-6-13-1s9 3 13 1zm0 0c4-7 13-6 13-1s-9 3-13 1z" fill="none" stroke="#6f5bff" stroke-width="3" stroke-linecap="round"/>
</svg>
`);

export const FORK_ANNUAL_RECAP_ICON = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ff8f6b"/><stop offset="1" stop-color="#ff5ea8"/></linearGradient></defs>
  <rect x="6" y="10" width="52" height="48" rx="12" fill="url(#a)"/>
  <rect x="10" y="22" width="44" height="30" rx="7" fill="#fff" opacity=".95"/>
  <path d="M10 22h44" stroke="#ff5ea8" stroke-width="5"/>
  <path d="M22 6v12M42 6v12" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  <path d="M21 38l6 6 14-14" fill="none" stroke="#ff5ea8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`);

export const FORK_REACTION_STATS_ICON = svgDataUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs><linearGradient id="r" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#4fc3ff"/><stop offset="1" stop-color="#7a6cff"/></linearGradient></defs>
  <rect x="6" y="6" width="52" height="52" rx="14" fill="url(#r)"/>
  <rect x="16" y="34" width="8" height="16" rx="3" fill="#fff"/>
  <rect x="28" y="24" width="8" height="26" rx="3" fill="#fff"/>
  <rect x="40" y="15" width="8" height="35" rx="3" fill="#fff"/>
  <path d="M16 18c6-5 12 3 18-1 5-3 9 1 14-3" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>
</svg>
`);
