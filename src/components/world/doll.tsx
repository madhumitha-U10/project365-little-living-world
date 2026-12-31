import type { Activity, WorldColor } from "@/lib/world";

/** A tiny storybook companion, drawn around her feet at (0, 0). */
export function Doll({ color, activity, celebrating = false, hairclip = false, satchel = false }: {
  color: WorldColor; activity: Activity; celebrating?: boolean; hairclip?: boolean; satchel?: boolean;
}) {
  const dress = `var(--${color})`;
  const trim = `var(--${color}-deep)`;
  const resting = activity === "resting" && !celebrating;
  const reading = activity === "reading" && !celebrating;
  return <g>
    <ellipse cx="0" cy="1" rx="27" ry="5" fill="var(--w-shadow)" />
    <g className={celebrating ? "character-celebrate" : "character-breathe"}>
      <path d="M-8 -23v16M8 -23v16" stroke="var(--w-skin)" strokeWidth="7" strokeLinecap="round"/>
      <path d="M-18 -3q-1-8 9-8q7 0 8 8q-8 5-17 0ZM1 -3q1-8 9-8q9 0 9 8q-9 5-18 0Z" fill="var(--w-wood-dark)"/>
      <path d="M-25 -49q-2-9 8-11h34q10 2 8 11l13 32q-38 14-76 0Z" fill={dress} stroke={trim} strokeWidth="1.8"/>
      <path d="M-26 -19q26 9 52 0" stroke="var(--paper)" strokeWidth="4" strokeDasharray="2 5" fill="none"/>
      <path d="M-10 -49q10 9 20 0" fill="none" stroke="var(--paper)" strokeWidth="5" strokeLinecap="round"/>
      <path d="M-14 -43L-23 -29M14 -43L23 -29" stroke="var(--w-skin)" strokeWidth="8" strokeLinecap="round"/>
      {celebrating && <path d="M-13 -43L-29 -61M13 -43L29 -61" stroke="var(--w-skin)" strokeWidth="8" strokeLinecap="round"/>}
      {activity === "gardening" && !celebrating && <path d="M18 -34L34 -27" stroke="var(--w-skin)" strokeWidth="7" strokeLinecap="round"/>}
      {satchel && <g><path d="M-13 -47L16 -20" stroke="var(--sage-deep)" strokeWidth="3"/><rect x="12" y="-29" width="18" height="16" rx="5" fill="var(--sage-deep)" stroke="var(--paper)" strokeWidth="1.5"/><path d="M15 -23h12" stroke="var(--butter)" strokeWidth="2"/></g>}
      <path d="M-34 -76q-8-42 13-49q22-13 43 1q19 13 12 49l-7 16h-54Z" fill="var(--w-hair-dark)"/>
      <ellipse cx="0" cy="-79" rx="31" ry="31" fill="var(--w-skin)"/>
      <path d="M-32 -79q-5-42 17-48q27-13 45 7q9 10 3 35q-9-12-12-23q-20 17-49 14Z" fill="var(--w-hair)"/>
      <path d="M-28 -88q-7 24-2 38M28 -88q7 24 2 38" stroke="var(--w-hair)" strokeWidth="9" strokeLinecap="round"/>
      <path d="M-16 -111q15-9 29 0" stroke="var(--w-hair-light)" strokeWidth="3" fill="none" strokeLinecap="round"/>
      {resting ? <g stroke="var(--w-ink)" strokeWidth="2.6" fill="none" strokeLinecap="round"><path d="M-17 -77q5 5 10 0M7 -77q5 5 10 0"/></g> :
        <g className="doll-blink"><ellipse cx="-12" cy="-77" rx="4.1" ry={reading ? 3 : 5.3} fill="var(--w-ink)"/><ellipse cx="12" cy="-77" rx="4.1" ry={reading ? 3 : 5.3} fill="var(--w-ink)"/><circle cx="-10.5" cy="-79" r="1.5" fill="var(--paper)"/><circle cx="13.5" cy="-79" r="1.5" fill="var(--paper)"/></g>}
      <ellipse cx="-21" cy="-66" rx="5.5" ry="3.5" fill="var(--rose)" opacity=".7"/><ellipse cx="21" cy="-66" rx="5.5" ry="3.5" fill="var(--rose)" opacity=".7"/>
      <path d="M-4 -64q4 4 8 0" stroke="var(--w-ink)" strokeWidth="2" fill="none" strokeLinecap="round"/>
      {hairclip && <path d="M22-111l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="var(--w-gold)" stroke="var(--butter-deep)" strokeWidth="1"/>}
      {!celebrating && activity === "reading" && <g><path d="M0 -30q-11-8-21-3v17q11-5 21 2q10-7 21-2v-17q-10-5-21 3Z" fill="var(--paper)" stroke="var(--lavender-deep)" strokeWidth="2"/><path d="M0 -30v16" stroke="var(--lavender-deep)" strokeWidth="1.5"/></g>}
      {!celebrating && activity === "cooking" && <g><path d="M-9 -36h18v9q0 8-9 8t-9-8Z" fill="var(--sky)" stroke="var(--sky-deep)" strokeWidth="1.5"/><path d="M-5 -40q-4-6 0-9M5 -40q-4-6 0-9" className="steam" stroke="var(--paper)" strokeWidth="2" fill="none"/></g>}
      {!celebrating && activity === "gardening" && <g><path d="M27 -34h15v12H27Z" fill="var(--sky-deep)" stroke="var(--paper)" strokeWidth="1.5"/><path d="M41 -27l10-8" stroke="var(--sky-deep)" strokeWidth="3"/><g className="droplets" fill="var(--sky-deep)"><circle cx="53" cy="-25" r="2"/><circle cx="58" cy="-17" r="2"/></g></g>}
      {!celebrating && activity === "remembering" && <g><rect x="-11" y="-37" width="22" height="19" rx="3" fill="var(--paper)" stroke="var(--w-gold)" strokeWidth="2"/><path d="M-8 -21l6-7 4 4 3-3 4 6Z" fill="var(--sage-deep)"/></g>}
    </g>
    {resting && <g className="float-soft" fill="var(--lavender-deep)" fontFamily="var(--font-display)" fontWeight="600"><text x="34" y="-102" fontSize="17">z</text><text x="46" y="-116" fontSize="12">z</text></g>}
    {celebrating && <g className="twinkle" fill="var(--w-gold)"><path d="M-40-100l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/><path d="M39-82l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/></g>}
  </g>;
}