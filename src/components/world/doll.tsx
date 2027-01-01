import type { Activity, WorldColor } from "@/lib/world";

/** A newly illustrated storybook companion. The house geometry and room anchors remain unchanged. */
export function Doll({ color, activity, celebrating = false, hairclip = false, satchel = false }: {
  color: WorldColor; activity: Activity; celebrating?: boolean; hairclip?: boolean; satchel?: boolean;
}) {
  const dress = `var(--${color})`;
  const trim = `var(--${color}-deep)`;
  const resting = activity === "resting" && !celebrating;
  const reading = activity === "reading" && !celebrating;
  return <g>
    <ellipse cx="0" cy="1" rx="29" ry="5.5" fill="var(--w-shadow)" />
    <g className={celebrating ? "character-celebrate" : "character-breathe"}>
      {/* Little boots and scalloped pinafore */}
      <path d="M-12-25v13q-9 0-10 8q9 6 21 0v-14M12-25v13q9 0 10 8q-9 6-21 0v-14" fill="var(--w-skin)" stroke="var(--w-wood-dark)" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M-24-48q-2-8 9-10h30q11 2 9 10l12 31q-36 16-72 0Z" fill={dress} stroke={trim} strokeWidth="2" strokeLinejoin="round"/>
      <path d="M-25-18q8-8 16 0q8-8 16 0q8-8 16 0" fill="none" stroke="var(--paper)" strokeWidth="3.5" strokeLinecap="round"/>
      <path d="M-12-48q12 11 24 0" fill="none" stroke="var(--paper)" strokeWidth="5" strokeLinecap="round"/>
      <path d="M-17-42L-27-28M17-42L27-28" stroke="var(--w-skin)" strokeWidth="8" strokeLinecap="round"/>
      {celebrating && <path d="M-16-42L-31-61M16-42L31-61" stroke="var(--w-skin)" strokeWidth="8" strokeLinecap="round"/>}
      {activity === "gardening" && !celebrating && <path d="M19-34L35-26" stroke="var(--w-skin)" strokeWidth="7" strokeLinecap="round"/>}
      {/* Satchel with stitched flap */}
      {satchel && <g><path d="M-13-47L15-20" stroke="var(--sage-deep)" strokeWidth="3"/><path d="M12-29q9-5 18 2v13q-9 5-18 0Z" fill="var(--sage-deep)" stroke="var(--paper)" strokeWidth="1.5"/><path d="M14-24h14l-2 6H16Z" fill="var(--butter)"/><circle cx="21" cy="-21" r="1.5" fill="var(--paper)"/></g>}
      {/* Hair silhouette and soft fringe */}
      <path d="M-34-79q-8-43 14-52q25-13 45 3q20 15 12 51l-7 19h-58Z" fill="var(--w-hair-dark)"/>
      <ellipse cx="0" cy="-80" rx="31" ry="32" fill="var(--w-skin)" stroke="var(--w-wood-dark)" strokeWidth="1.2"/>
      <path d="M-31-84q-4-35 18-43q24-12 42 7q8 9 5 30q-12-3-19-20q-15 16-46 15Z" fill="var(--w-hair)"/>
      <path d="M-30-82q-8 24-1 42M30-82q8 24 1 42" stroke="var(--w-hair)" strokeWidth="9" strokeLinecap="round"/>
      <path d="M-17-111q14-11 30-1" stroke="var(--w-hair-light)" strokeWidth="3" fill="none" strokeLinecap="round"/>
      {/* Face */}
      {resting ? <g stroke="var(--w-ink)" strokeWidth="2.5" fill="none" strokeLinecap="round"><path d="M-17-78q5 5 10 0M7-78q5 5 10 0"/></g> :
        <g className="doll-blink"><ellipse cx="-12" cy="-78" rx="4" ry={reading ? 3 : 5.1} fill="var(--w-ink)"/><ellipse cx="12" cy="-78" rx="4" ry={reading ? 3 : 5.1} fill="var(--w-ink)"/><circle cx="-10.5" cy="-80" r="1.5" fill="var(--paper)"/><circle cx="13.5" cy="-80" r="1.5" fill="var(--paper)"/></g>}
      <ellipse cx="-21" cy="-66" rx="5.5" ry="3.5" fill="var(--rose)" opacity=".68"/><ellipse cx="21" cy="-66" rx="5.5" ry="3.5" fill="var(--rose)" opacity=".68"/>
      <path d="M-4-64q4 4 8 0" stroke="var(--w-ink)" strokeWidth="2" fill="none" strokeLinecap="round"/>
      {/* Ribbon bow and optional star clip */}
      <path d="M-24-105q-12-13-15-2q-1 9 15 7q12 10 17 0q-2-10-17-5Z" fill="var(--rose)" stroke="var(--blush-deep)" strokeWidth="1.2"/>
      <circle cx="-24" cy="-103" r="3" fill="var(--butter)"/>
      {hairclip && <path d="M22-111l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="var(--w-gold)" stroke="var(--butter-deep)" strokeWidth="1"/>}
      {!celebrating && activity === "reading" && <g><path d="M0-30q-11-8-21-3v17q11-5 21 2q10-7 21-2v-17q-10-5-21 3Z" fill="var(--paper)" stroke="var(--lavender-deep)" strokeWidth="2"/><path d="M0-30v16" stroke="var(--lavender-deep)" strokeWidth="1.5"/></g>}
      {!celebrating && activity === "cooking" && <g><path d="M-9-36h18v9q0 8-9 8t-9-8Z" fill="var(--sky)" stroke="var(--sky-deep)" strokeWidth="1.5"/><path d="M-5-40q-4-6 0-9M5-40q-4-6 0-9" className="steam" stroke="var(--paper)" strokeWidth="2" fill="none"/></g>}
      {!celebrating && activity === "gardening" && <g><path d="M27-34h15v12H27Z" fill="var(--sky-deep)" stroke="var(--paper)" strokeWidth="1.5"/><path d="M41-27l10-8" stroke="var(--sky-deep)" strokeWidth="3"/><g className="droplets" fill="var(--sky-deep)"><circle cx="53" cy="-25" r="2"/><circle cx="58" cy="-17" r="2"/></g></g>}
      {!celebrating && activity === "remembering" && <g><rect x="-11" y="-37" width="22" height="19" rx="3" fill="var(--paper)" stroke="var(--w-gold)" strokeWidth="2"/><path d="M-8-21l6-7 4 4 3-3 4 6Z" fill="var(--sage-deep)"/></g>}
    </g>
    {resting && <g className="float-soft" fill="var(--lavender-deep)" fontFamily="var(--font-display)" fontWeight="600"><text x="34" y="-102" fontSize="17">z</text><text x="46" y="-116" fontSize="12">z</text></g>}
    {celebrating && <g className="twinkle" fill="var(--w-gold)"><path d="M-40-100l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/><path d="M39-82l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/></g>}
  </g>;
}
