import type { ReactNode } from "react";

/**
 * Decorative illustration layer only. Coordinates are intentionally aligned
 * to the existing dollhouse SVG viewBox; no room, furniture, or hotspot geometry
 * is changed by this component.
 */
export function WhimsicalDetails() {
  const sparkle = (x: number, y: number, scale = 1, color = "var(--w-gold)") => (
    <path key={`${x}-${y}`} d="M0-7 2-2 7 0 2 2 0 7-2 2-7 0-2-2Z"
      transform={`translate(${x} ${y}) scale(${scale})`} fill={color} opacity=".82" />
  );
  const flower = (x: number, y: number, color: string, scale = 1) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${scale})`}>
      <g fill={color}>
        <ellipse cy="-5" rx="3.2" ry="5" /><ellipse cy="-5" rx="3.2" ry="5" transform="rotate(72)" />
        <ellipse cy="-5" rx="3.2" ry="5" transform="rotate(144)" /><ellipse cy="-5" rx="3.2" ry="5" transform="rotate(216)" />
        <ellipse cy="-5" rx="3.2" ry="5" transform="rotate(288)" />
      </g><circle r="2.2" fill="var(--butter-deep)" />
    </g>
  );
  const vine = (d: string, leaves: Array<[number, number, number]>) => (
    <g><path d={d} fill="none" stroke="var(--w-leaf-dark)" strokeWidth="2.2" strokeLinecap="round" opacity=".65" />
      {leaves.map(([x,y,a],i)=><path key={i} d="M0 0q-5-7 2-10q7 5-2 10Z" transform={`translate(${x} ${y}) rotate(${a})`} fill="var(--w-leaf)" stroke="var(--w-leaf-dark)" strokeWidth=".7" />)}
    </g>
  );
  return (
    <g pointerEvents="none" aria-hidden="true">
      {/* attic: tiny framed keepsakes and a soft garland */}
      <g opacity=".9">
        <path d="M302 126Q390 148 500 130T700 126" fill="none" stroke="var(--rose)" strokeWidth="2" strokeDasharray="2 7" />
        {flower(350,137,"var(--rose)",.75)}{flower(650,131,"var(--lavender-deep)",.75)}
        <rect x="694" y="165" width="34" height="42" rx="3" fill="var(--paper)" stroke="var(--w-gold)" strokeWidth="2" />
        <path d="M700 199q7-17 14-10t8 10Z" fill="var(--sage)" />
        {sparkle(742,151,.7)}{sparkle(276,185,.65,"var(--rose)")}
      </g>
      {/* bedroom: tiny floral wall art and delicate wallpaper flourishes */}
      <g opacity=".88">
        <rect x="338" y="300" width="34" height="42" rx="3" fill="var(--paper)" stroke="var(--rose)" strokeWidth="2.5" />
        <path d="M344 334q9-19 22-2" fill="none" stroke="var(--sage-deep)" strokeWidth="2" />
        {flower(355,319,"var(--rose)",.8)}
        {vine("M238 389q24-20 43 0t44 0",[[250,382,-35],[268,379,35],[291,385,-35],[314,381,30]])}
        {sparkle(450,303,.7)}{sparkle(464,338,.48,"var(--rose)")}
      </g>
      {/* study: art prints, paper stars and a trailing desk-side plant motif */}
      <g opacity=".88">
        <rect x="548" y="300" width="38" height="38" rx="3" fill="var(--paper)" stroke="var(--sage-deep)" strokeWidth="2.5" />
        <path d="M553 329q8-18 15-8t14-8" fill="none" stroke="var(--sage-deep)" strokeWidth="2" />
        {flower(567,313,"var(--butter-deep)",.7)}
        {sparkle(620,304,.65,"var(--lavender-deep)")}{sparkle(750,335,.55)}
        {vine("M520 424q20-15 35 0t34 0",[[531,418,-35],[549,420,35],[572,418,-35]])}
      </g>
      {/* kitchen: recipe-card illustration and tiny herb blossoms */}
      <g opacity=".9">
        <rect x="420" y="514" width="48" height="34" rx="3" fill="var(--paper)" stroke="var(--w-wood)" strokeWidth="2" />
        <path d="M428 538q7-16 14-5t17-9" fill="none" stroke="var(--rose)" strokeWidth="2" />
        {flower(443,526,"var(--rose)",.65)}
        {sparkle(482,526,.55)}{sparkle(646,526,.55,"var(--lavender-deep)")}
        {vine("M626 550q18-12 30 0t30 0",[[636,545,-35],[652,546,35],[673,545,-35]])}
      </g>
      {/* garden: tiny fluttering butterflies, flower accents and a storybook arch */}
      <g transform="translate(808 484)" opacity=".95">
        <path d="M18 158q12-40 30-50q18-12 36 0" fill="none" stroke="var(--w-gold)" strokeWidth="2" strokeDasharray="3 5" />
        <g className="flutter" transform="translate(62 96)">
          <path d="M0 0C-18-22-27-3-5 5C-25 16-9 29 1 9C13 29 29 16 7 5C29-3 18-22 0 0Z" fill="var(--lavender-deep)" stroke="var(--paper)" strokeWidth="1.5" />
        </g>
        {flower(150,180,"var(--rose)",.9)}{flower(182,168,"var(--butter-deep)",.7)}
        {sparkle(282,104,.8)}{sparkle(320,166,.55,"var(--rose)")}
      </g>
      {/* subtle hand-illustrated glints across the house */}
      <g>{[[192,248],[804,248],[205,476],[794,478],[196,700],[796,700],[500,244],[788,112]].map(([x,y],i)=>sparkle(x,y,i%2?.48:.65,i%3?"var(--w-gold)":"var(--rose)"))}</g>
    </g>
  );
}
