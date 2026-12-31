import type { Activity, WorldColor } from "@/lib/world";

/** Original chibi doll, drawn around her feet at (0, 0); about 118 units tall. */
export function Doll({
  color,
  activity,
  celebrating = false,
  hairclip = false,
  satchel = false,
}: {
  color: WorldColor;
  activity: Activity;
  celebrating?: boolean;
  hairclip?: boolean;
  satchel?: boolean;
}) {
  const dress = `var(--${color})`;
  const trim = `var(--${color}-deep)`;
  const resting = activity === "resting" && !celebrating;
  const looksDown = activity === "reading" && !celebrating;
  return (
    <g>
      <ellipse cx="0" cy="1" rx="25" ry="5" fill="var(--w-shadow)" />
      <g className={celebrating ? "character-celebrate" : "character-breathe"}>
        {/* legs */}
        <path d="M-8 -20V-4M8 -20V-4" stroke="var(--w-skin)" strokeWidth="8" strokeLinecap="round" />
        <path d="M-13 -1c0-6 10-6 10 0ZM3 -1c0-6 10-6 10 0Z" fill="var(--w-wood-dark)" />
        {/* back hair */}
        <path d="M-34 -76c-4 26-2 38 6 42h56c8-4 10-16 6-42Z" fill="var(--w-hair-dark)" />
        {/* dress */}
        <path d="M-11 -48h22l13 32c-14 6-34 6-48 0Z" fill={dress} />
        <path d="M-23 -17c14 6 32 6 46 0" stroke={trim} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeDasharray="1 5" />
        <path d="M-8 -48c3 6 13 6 16 0" fill="var(--paper)" />
        {/* arms */}
        {celebrating ? (
          <path d="M-11 -43L-26 -58M11 -43L26 -58" stroke="var(--w-skin)" strokeWidth="7" strokeLinecap="round" />
        ) : activity === "gardening" ? (
          <path d="M-11 -42L-20 -28M11 -42L27 -36" stroke="var(--w-skin)" strokeWidth="7" strokeLinecap="round" />
        ) : (
          <path d="M-12 -42L-15 -29L-6 -27M12 -42L15 -29L6 -27" stroke="var(--w-skin)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        )}
        {satchel && (
          <g>
            <path d="M-11 -47L15 -23" stroke="var(--sage-deep)" strokeWidth="2.5" />
            <rect x="10" y="-28" width="16" height="13" rx="4" fill="var(--sage-deep)" />
            <path d="M10 -23h16" stroke="var(--sage)" strokeWidth="2" />
          </g>
        )}
        {/* head */}
        <ellipse cx="0" cy="-77" rx="32" ry="30" fill="var(--w-skin)" />
        <path d="M-33 -74C-38 -122 38 -122 33 -74C27 -82 22 -91 19 -95C8 -86 -12 -84 -20 -92C-23 -84 -28 -79 -33 -74Z" fill="var(--w-hair)" />
        <path d="M-17 -105C-8 -111 6 -111 15 -106" stroke="var(--w-hair-light)" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="-30" cy="-99" r="10" fill="var(--w-hair)" />
        <circle cx="30" cy="-99" r="10" fill="var(--w-hair)" />
        <path d="M-37 -90l8-3 5 6M37 -90l-8-3-5 6" stroke={trim} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {/* face */}
        {resting || celebrating ? (
          <path
            d={resting ? "M-18 -73c3 4 8 4 11 0M7 -73c3 4 8 4 11 0" : "M-18 -71c3-5 8-5 11 0M7 -71c3-5 8-5 11 0"}
            stroke="var(--w-ink)" strokeWidth="2.6" fill="none" strokeLinecap="round"
          />
        ) : (
          <g transform={looksDown ? "translate(0 3)" : "translate(0 0)"}>
            <g className="doll-blink">
            <ellipse cx="-12" cy="-73" rx="4" ry="5.4" fill="var(--w-ink)" />
            <ellipse cx="12" cy="-73" rx="4" ry="5.4" fill="var(--w-ink)" />
            <circle cx="-10.6" cy="-75" r="1.5" fill="var(--paper)" />
            <circle cx="13.4" cy="-75" r="1.5" fill="var(--paper)" />
            </g>
          </g>
        )}
        <ellipse cx="-20" cy="-64" rx="5" ry="3" fill="var(--rose)" opacity=".65" />
        <ellipse cx="20" cy="-64" rx="5" ry="3" fill="var(--rose)" opacity=".65" />
        <path d="M-3.5 -63c2 2.8 5 2.8 7 0" stroke="var(--w-ink)" strokeWidth="2" fill="none" strokeLinecap="round" />
        {hairclip && (
          <path d="M20 -101l2.4 5 5.4.7-4 3.7 1 5.4-4.8-2.7-4.8 2.7 1-5.4-4-3.7 5.4-.7Z" fill="var(--w-gold)" stroke="var(--butter-deep)" strokeWidth="1" />
        )}
        {/* what she is holding */}
        {!celebrating && activity === "reading" && (
          <g>
            <path d="M0 -26C-6 -31 -15 -31 -20 -28V-14C-15 -17 -6 -17 0 -12C6 -17 15 -17 20 -14V-28C15 -31 6 -31 0 -26Z" fill="var(--lavender-deep)" />
            <path d="M0 -28C-6 -32 -14 -32 -18 -30V-18C-13 -20 -6 -19 0 -15C6 -19 13 -20 18 -18V-30C14 -32 6 -32 0 -28Z" fill="var(--paper)" />
          </g>
        )}
        {!celebrating && activity === "cooking" && (
          <g>
            <path d="M-7 -33H7V-24Q7 -19 0 -19T-7 -24Z" fill="var(--sky)" stroke="var(--sky-deep)" strokeWidth="1.4" />
            <path className="steam" d="M-2 -37c-3-4 3-5 0-10M4 -37c-3-4 3-5 0-10" stroke="var(--paper)" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        )}
        {!celebrating && activity === "gardening" && (
          <g>
            <path d="M23 -39h17v14H23Z M40 -29L54 -39" fill="var(--sky-deep)" stroke="var(--sky-deep)" strokeWidth="3" strokeLinejoin="round" />
            <g className="droplets" fill="var(--sky-deep)">
              <circle cx="57" cy="-32" r="2" /><circle cx="60" cy="-24" r="2" /><circle cx="56" cy="-16" r="2" />
            </g>
          </g>
        )}
        {!celebrating && activity === "remembering" && (
          <g>
            <rect x="-11" y="-36" width="22" height="19" rx="2" fill="var(--paper)" stroke="var(--butter-deep)" strokeWidth="2" />
            <path d="M-8 -21l6-7 4 4 3-3 3 6Z" fill="var(--sage-deep)" />
          </g>
        )}
      </g>
      {resting && (
        <g className="float-soft" fill="var(--lavender-deep)" fontFamily="var(--font-display)" fontWeight="600">
          <text x="34" y="-100" fontSize="17">z</text>
          <text x="46" y="-114" fontSize="12">z</text>
        </g>
      )}
    </g>
  );
}
