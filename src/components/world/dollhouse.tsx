import { useId, type KeyboardEvent, type ReactNode } from "react";
import { ROOM_INFO, type Activity, type RoomKey, type WorldState } from "@/lib/world";
import { cn } from "@/lib/utils";
import { Doll } from "./doll";
import { WhimsicalDetails } from "./whimsical-details";

const BOOK_COLORS = ["rose", "sage-deep", "butter-deep", "lavender-deep", "sky-deep", "blush-deep"];
const PETALS = ["rose", "lavender-deep", "w-gold", "blush", "lavender"];
const fill = (token: string | undefined) => `var(--${token ?? "blush"})`;

const ACTIVITY: Record<RoomKey, Activity> = {
  bedroom: "resting", study: "reading", kitchen: "cooking", garden: "gardening", memory: "remembering",
};

const CROPS: Record<RoomKey, string> = {
  bedroom: "213 269 280 206",
  study: "507 269 280 206",
  kitchen: "213 487 574 216",
  memory: "204 96 592 168",
  garden: "812 548 372 226",
};

/** Close-up of each reward where it stands, with anything it sits on. Garden items include the garden's offset. */
const REWARD_VIEWS: Record<string, { box: string; with?: string }> = {
  "little-bed": { box: "340 344 138 138" }, "little-desk": { box: "656 354 112 112" }, "little-table": { box: "432 572 152 152" },
  "garden-patch": { box: "962 652 156 156" }, "memory-frame": { box: "448 138 90 90" },
  "heart-cushion": { box: "424 376 52 52", with: "little-bed" }, "floor-cushion": { box: "520 402 84 84" },
  "knitted-throw": { box: "400 398 68 68", with: "little-bed" }, "plush-bunny": { box: "350 346 68 68", with: "little-bed" },
  "cushioned-stool": { box: "380 634 66 66" }, "honey-candle": { box: "234 554 50 50" }, "picnic-blanket": { box: "810 706 108 108" },
  "velvet-pouf": { box: "666 194 68 68" }, "fairy-lights": { box: "234 268 84 84" },
  bookshelf: { box: "530 306 148 148" }, "reading-lamp": { box: "702 350 64 64", with: "little-desk" }, "window-plant": { box: "646 306 80 80" },
  "star-mobile": { box: "352 270 96 96" }, "lavender-pillow": { box: "394 362 74 74", with: "little-bed" },
  "tea-shelf": { box: "396 502 108 108" }, "hanging-herbs": { box: "520 492 112 100" }, "rose-trellis": { box: "808 562 150 150" },
  "butterfly-house": { box: "1086 552 120 120" }, "garden-lantern": { box: "876 632 114 114" }, "memory-garland": { box: "376 116 74 58" },
  "golden-frame": { box: "446 134 94 94", with: "memory-frame" }, "artist-easel": { box: "706 368 98 98" }, "window-seat": { box: "234 346 108 108" },
};

export function RewardPicture({ rewardKey, className }: { rewardKey: string; className?: string }) {
  const view = REWARD_VIEWS[rewardKey];
  if (!view) {
    return (
      <svg viewBox="-42 -122 84 84" className={className} aria-hidden="true">
        {rewardKey === "sage-satchel" ? <g transform="translate(-26 -50) scale(1.4)"><Doll color="blush" activity="cooking" satchel /></g> : <Doll color="blush" activity="remembering" hairclip={rewardKey === "star-hairclip"} />}
      </svg>
    );
  }
  const decor = new Set(view.with ? [rewardKey, view.with] : [rewardKey]);
  return <Dollhouse night={false} view={view.box} world={{ decor, books: 14, blooms: 12, frames: 0, pinned: 0, patches: 12, cups: 2, stars: 0, color: "blush", characterRoom: null }} {...(className ? { className } : {})} />;
}

interface DollhouseProps {
  world: Omit<WorldState, "characterRoom"> & { characterRoom: RoomKey | null };
  /** An exact part of the drawing, used for reward pictures. */
  view?: string;
  night: boolean;
  timeOfDay?: "morning" | "afternoon" | "evening" | "night";
  /** Taller drawing with the garden below the house, for narrow screens. */
  stacked?: boolean;
  /** Shows one room close up. */
  focus?: RoomKey;
  celebrating?: boolean;
  onOpenRoom?: (room: RoomKey) => void;
  className?: string;
}

export function Dollhouse({ world, night, timeOfDay = night ? "night" : "afternoon", view, stacked = false, focus, celebrating = false, onOpenRoom, className }: DollhouseProps) {
  const id = useId();
  const tall = stacked && !focus;
  const viewBox = view ?? (focus ? CROPS[focus] : tall ? "176 -14 648 1110" : "0 -14 1200 814");
  const garden = tall ? "translate(202 652) scale(1.58)" : "translate(808 484)";
  const has = (key: string) => world.decor.has(key);
  const showCharacterIn = focus ?? world.characterRoom;

  const doll = (room: RoomKey, x: number, y: number, scale = 1) =>
    showCharacterIn === room && (
      <g key={room} transform={`translate(${x} ${y}) scale(${scale})`} data-testid={`doll-${room}`}>
        <g className="appear character-wander">
          <Doll color={world.color} activity={ACTIVITY[room]} celebrating={celebrating} hairclip={has("star-hairclip")} satchel={has("sage-satchel")} />
        </g>
      </g>
    );

  const room = (key: RoomKey, shape: ReactNode, tag: { x: number; y: number; size?: number }) => {
    if (!onOpenRoom || focus) return null;
    const size = tag.size ?? (tall ? 23 : 15);
    const width = ROOM_INFO[key].name.length * size * 0.56 + size * 1.7;
    const open = () => onOpenRoom(key);
    return (
      <g
        className="room-hotspot"
        role="button"
        tabIndex={0}
        aria-label={`Open the ${ROOM_INFO[key].name}`}
        onClick={open}
        onKeyDown={(event: KeyboardEvent) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          open();
        }}
      >
        <g fill="transparent">{shape}</g>
        <g className="room-focus" fill="none" stroke="var(--w-gold)" strokeWidth="5" strokeLinejoin="round">{shape}</g>
        <g className="room-tag">
          <rect x={tag.x} y={tag.y} width={width} height={size * 1.75} rx={size * 0.87} fill="var(--paper)" stroke="var(--w-frame-edge)" />
          <text x={tag.x + width / 2} y={tag.y + size * 1.21} textAnchor="middle" fontSize={size} fontFamily="var(--font-display)" fontWeight="600" fill="var(--w-ink)">
            {ROOM_INFO[key].name}
          </text>
        </g>
      </g>
    );
  };

  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio={view ? "xMidYMid slice" : "xMidYMid meet"}
      {...(view ? { "aria-hidden": true } : {})}
      className={cn("world-scene block w-full", night && "world-night", `world-${timeOfDay}`, className)}
      role={onOpenRoom ? "group" : "img"}
      aria-label={focus ? `Inside the ${ROOM_INFO[focus].name}` : "Your little dollhouse and garden"}
    >
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--w-sky-top)" />
          <stop offset="1" stopColor="var(--w-sky-low)" />
        </linearGradient>
        <radialGradient id={`${id}glow`}>
          <stop offset="0" stopColor="var(--w-gold)" stopOpacity=".62" />
          <stop offset=".45" stopColor="var(--w-gold)" stopOpacity=".24" />
          <stop offset="1" stopColor="var(--w-gold)" stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}tiles`} width="26" height="20" patternUnits="userSpaceOnUse">
          <rect width="26" height="20" fill="var(--w-roof)" />
          <path d="M0 0a13 11 0 0 0 26 0M-13 10a13 11 0 0 0 26 0M13 10a13 11 0 0 0 26 0" fill="none" stroke="var(--w-roof-dark)" strokeWidth="1.7" />
        </pattern>
        <pattern id={`${id}floral`} width="30" height="30" patternUnits="userSpaceOnUse">
          <rect width="30" height="30" fill="var(--blush)" />
          <g fill="var(--rose)" opacity=".5"><circle cx="8" cy="8" r="2" /><circle cx="23" cy="22" r="2" /></g>
          <path d="M8 11v5M23 25v4" stroke="var(--sage-deep)" opacity=".3" />
        </pattern>
        <pattern id={`${id}stripes`} width="22" height="22" patternUnits="userSpaceOnUse">
          <rect width="22" height="22" fill="var(--sage)" />
          <rect width="9" height="22" fill="var(--paper)" opacity=".28" />
        </pattern>
        <pattern id={`${id}checks`} width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="24" height="24" fill="var(--butter)" />
          <path d="M0 0h24M0 0v24" stroke="var(--paper)" strokeWidth="2.5" opacity=".7" />
        </pattern>
        <pattern id={`${id}dots`} width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill="var(--lavender)" />
          <circle cx="5" cy="5" r="1.4" fill="var(--paper)" /><circle cx="15" cy="15" r="1.4" fill="var(--paper)" />
        </pattern>
      </defs>

      {/* Complete cottage illustration: pastel storybook watercolor direction */}
      <rect x="-20" y="-20" width="1240" height="1140" fill="var(--w-sky-low)"/>
      <path d="M-20 430Q140 340 300 430T620 420T920 410T1220 430V1140H-20Z" fill="var(--w-hill-far)"/>
      <path d="M-20 590Q160 520 340 580T700 570T1220 580V1140H-20Z" fill="var(--w-hill)"/>
      <path d="M-20 690Q260 650 500 700T980 675T1220 700V1140H-20Z" fill="var(--w-grass)"/>
      <g className="day-only"><circle cx="118" cy="112" r="48" fill="var(--butter)"/><circle cx="118" cy="112" r="62" fill="var(--butter)" opacity=".16"/></g>
      <g className="night-only"><path d="M112 72a39 39 0 1 0 34 65a44 44 0 0 1-34-65Z" fill="var(--butter)"/></g>
      <g fill="var(--w-cloud)" opacity=".8"><path d="M20 210q-3-25 27-29q10-36 49-19q29-2 30 31q24 15 4 31H43q-27 0-23-14Z"/><path d="M1000 150q-2-22 26-25q9-32 44-17q27-2 29 27q21 13 4 28h-93q-20 0-10-13Z"/></g>
      <g className="night-only" fill="var(--butter)">{Array.from({length:22},(_,i)=><path key={i} className="twinkle" d="M0-6L1.5-1.5 6 0 1.5 1.5 0 6-1.5 1.5-6 0-1.5-1.5Z" transform={"translate("+(50+(i*97)%1090)+" "+(35+(i*53)%220)+")"}/>)}</g>
      {/* Flowering trees */}
      <g><path d="M105 694q-10-90 5-145" stroke="var(--w-wood-dark)" strokeWidth="20" fill="none" strokeLinecap="round"/><circle cx="84" cy="500" r="66" fill="var(--w-leaf)"/><circle cx="145" cy="525" r="56" fill="var(--w-leaf)"/><circle cx="111" cy="455" r="57" fill="var(--sage)"/>{[[60,495],[104,448],[145,520],[88,540],[134,470]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="8" fill="var(--rose)"/>)}</g>
      <g><path d="M900 700q8-95 0-150" stroke="var(--w-wood-dark)" strokeWidth="16" fill="none" strokeLinecap="round"/><circle cx="875" cy="500" r="55" fill="var(--w-leaf)"/><circle cx="930" cy="520" r="62" fill="var(--sage)"/><circle cx="913" cy="462" r="54" fill="var(--w-leaf)"/>{[[866,490],[910,455],[938,520],[887,540],[945,480]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="7" fill={i%2?"var(--lavender-deep)":"var(--rose)"}/>)}</g>
      {/* Cottage roof and chimney */}
      <path d="M170 285L260 120Q500 -60 740 120L830 285Z" fill="var(--w-roof)" stroke="var(--w-roof-dark)" strokeWidth="9" strokeLinejoin="round"/>
      <path d="M205 276L278 135Q500 -24 722 135L795 276" fill="none" stroke="var(--blush)" strokeWidth="8" strokeLinecap="round"/>
      <path d="M620 112V42h42v96Z" fill="var(--w-wood)"/><path d="M610 48h62v15h-62Z" fill="var(--w-wood-dark)"/>
      {Array.from({length:15},(_,i)=><path key={i} d={"M"+(220+i*39)+" 251q18 18 36 0"} fill="none" stroke="var(--rose)" strokeWidth="5" strokeLinecap="round"/>)}
      <rect x="190" y="260" width="620" height="450" rx="18" fill="var(--w-frame)" stroke="var(--w-wood-dark)" strokeWidth="8"/>
      <path d="M208 270H792V710H208Z" fill="var(--w-floor)"/>
      {/* attic memory room */}
      <path d="M208 260L280 126H720L792 260Z" fill="var(--lavender)" stroke="var(--w-wood-dark)" strokeWidth="5"/>
      <path d="M292 222Q500 244 708 222" stroke="var(--rose)" strokeWidth="5" fill="none"/>
      <g stroke="var(--w-wood)" strokeWidth="5" fill="var(--paper)"><rect x="332" y="164" width="56" height="47" rx="4"/><rect x="422" y="154" width="56" height="54" rx="4"/><rect x="522" y="154" width="56" height="54" rx="4"/><rect x="612" y="164" width="56" height="47" rx="4"/></g>
      <g fill="var(--rose)"><path d="M348 195l12-18 12 18Z"/><path d="M438 193l12-20 12 20Z"/><path d="M538 193l12-20 12 20Z"/><path d="M628 195l12-18 12 18Z"/></g>
      <path d="M208 260H792M208 476H792M208 706H792M500 260V706" stroke="var(--w-wood-dark)" strokeWidth="10"/>
      <path d="M390 230h220" stroke="var(--w-wood)" strokeWidth="8" strokeLinecap="round"/>
      <g fill="var(--butter)"><path d="M420 222l8 13h-16Z"/><path d="M500 222l8 13h-16Z"/><path d="M580 222l8 13h-16Z"/></g>
      {doll("memory",650,250,.86)}
      {/* bedroom: floral wallpaper, window and quilted bed */}
      <rect x="214" y="276" width="278" height="192" fill="var(--blush)"/><path d="M232 294h242v154H232Z" fill="var(--paper)" opacity=".25"/>
      <g stroke="var(--w-wood)" strokeWidth="6"><rect x="250" y="310" width="74" height="82" rx="6" fill="var(--sky)"/><path d="M287 310v82M250 350h74" fill="none"/></g>
      <path d="M245 308q20 12 37 0q18 12 37 0" stroke="var(--rose)" strokeWidth="8" fill="none"/>
      <rect x="340" y="385" width="125" height="60" rx="10" fill="var(--w-wood)"/><rect x="346" y="367" width="112" height="42" rx="16" fill="var(--paper)" stroke="var(--w-frame-edge)" strokeWidth="4"/>
      <rect x="355" y="371" width="46" height="26" rx="12" fill="var(--lavender)"/><path d="M344 420q60 20 115 0v26H344Z" fill="var(--rose)"/>
      <path d="M405 386q-16-13-4-21q8-4 12 5q7-9 14-3q10 10-7 19Z" fill="var(--rose)"/>
      <path d="M345 445v18M460 445v18" stroke="var(--w-wood-dark)" strokeWidth="7"/>
      {doll("bedroom",265,442,.78)}
      {/* study: bookcase, desk and telescope */}
      <rect x="508" y="276" width="284" height="192" fill="var(--sage)" opacity=".55"/><path d="M526 292h248v156H526Z" fill="var(--paper)" opacity=".25"/>
      <g stroke="var(--w-wood-dark)" strokeWidth="5" fill="var(--w-wood)"><rect x="654" y="302" width="106" height="95" rx="5"/><path d="M654 332h106M654 364h106" fill="none"/></g>
      <g fill="var(--rose)"><rect x="666" y="309" width="12" height="21" rx="2"/><rect x="685" y="312" width="13" height="18" rx="2"/><rect x="705" y="306" width="12" height="24" rx="2"/><rect x="727" y="312" width="15" height="18" rx="2"/></g>
      <g fill="var(--lavender-deep)"><rect x="666" y="338" width="14" height="23" rx="2"/><rect x="689" y="340" width="14" height="21" rx="2"/><rect x="713" y="338" width="14" height="23" rx="2"/></g>
      <path d="M548 380h82v12h-82ZM556 392v48M622 392v48" stroke="var(--w-wood-dark)" strokeWidth="7" fill="none"/>
      <rect x="560" y="350" width="56" height="31" rx="4" fill="var(--paper)" stroke="var(--w-wood)" strokeWidth="3"/><path d="M570 357h35M570 365h28" stroke="var(--rose)" strokeWidth="3"/>
      <path d="M744 292v-28" stroke="var(--w-wood-dark)" strokeWidth="4"/><path d="M727 264q17-28 34 0Z" fill="var(--butter)"/>
      {doll("study",600,442,.78)}
      {/* kitchen and creative table */}
      <rect x="214" y="490" width="578" height="210" fill="var(--peach)" opacity=".58"/><path d="M228 502h550v184H228Z" fill="var(--paper)" opacity=".18"/>
      <rect x="252" y="580" width="130" height="82" rx="8" fill="var(--w-wood)"/><path d="M252 600h130" stroke="var(--w-wood-dark)" strokeWidth="5"/>
      <rect x="264" y="610" width="48" height="42" rx="4" fill="var(--sage)"/><rect x="322" y="610" width="48" height="42" rx="4" fill="var(--blush)"/>
      <rect x="250" y="565" width="135" height="16" rx="5" fill="var(--w-wood-dark)"/>
      <g fill="var(--butter)"><path d="M280 562q-12-26 0-32q14 6 4 32Z"/><path d="M340 562q-12-26 0-32q14 6 4 32Z"/></g>
      <path d="M420 650h145v13H420ZM435 663v30M550 663v30" stroke="var(--w-wood-dark)" strokeWidth="7" fill="none"/>
      <rect x="426" y="608" width="132" height="42" rx="8" fill="var(--paper)" stroke="var(--rose)" strokeWidth="4"/>
      <path d="M426 628h132M448 608v42M470 608v42M492 608v42M514 608v42M536 608v42" stroke="var(--rose)" strokeWidth="3" opacity=".7"/>
      <circle cx="490" cy="600" r="13" fill="var(--rose)"/>
      <path d="M620 650v-82h132v82M610 570h152v-14H610" fill="var(--w-wood)" stroke="var(--w-wood-dark)" strokeWidth="4"/>
      <g fill="var(--w-leaf)"><path d="M644 555q-20-28-5-35q18 9 5 35Z"/><path d="M690 555q-5-33 12-34q13 18-12 34Z"/><path d="M728 555q-22-22-8-33q20 7 8 33Z"/></g>
      {doll("kitchen",570,686,.78)}
      {/* garden terrace, swing, flowers and gift parcel */}
      <path d="M820 545q60-65 145-18q70 32 120 5v180H820Z" fill="var(--w-hill)"/>
      <path d="M842 700q-8-88 40-125q30-25 58 0q40-28 70 8q38 44 30 117Z" fill="var(--sage)" stroke="var(--w-leaf-dark)" strokeWidth="4"/>
      <path d="M850 696q80-40 180 0" stroke="var(--w-wood)" strokeWidth="8" fill="none"/>
      <g fill="var(--rose)" stroke="var(--paper)" strokeWidth="2"><circle cx="870" cy="620" r="9"/><circle cx="902" cy="646" r="8"/><circle cx="1004" cy="625" r="10"/><circle cx="1040" cy="662" r="8"/><circle cx="956" cy="600" r="9"/></g>
      <g fill="var(--w-wood)"><path d="M860 700h180l-10 18H870Z"/><path d="M890 700v-44h12v44M1008 700v-44h12v44"/></g>
      <path d="M895 655q48-26 96 0" stroke="var(--rose)" strokeWidth="6" fill="none"/>
      <g transform="translate(1090 670)"><rect x="-22" y="-34" width="44" height="38" rx="5" fill="var(--lavender-deep)" stroke="var(--paper)" strokeWidth="3"/><path d="M0-34v38M-22-17h44" stroke="var(--butter)" strokeWidth="5"/><path d="M0-34q-20-20-20-6q0 8 20 6q20-20 20-6q0 8-20 6Z" fill="var(--rose)"/></g>
      {doll("garden",950,690,.78)}
      {/* blossoms, vines, butterflies and stepping stones */}
      <g fill="none" stroke="var(--w-leaf-dark)" strokeWidth="4" strokeLinecap="round"><path d="M198 330q-30 55 4 100t-2 96M802 330q30 55-4 100t2 96"/></g>
      {[[198,350],[208,398],[196,448],[802,350],[792,398],[804,448],[250,720],[310,735],[740,730],[1080,720]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="7" fill="var(--rose)"/><circle cx={x+8} cy={y-4} r="5" fill="var(--paper)"/></g>)}
      <g fill="var(--w-gold)" className="twinkle"><path d="M940 160l5 12 12 5-12 5-5 12-5-12-12-5 12-5Z"/><path d="M160 300l4 9 9 4-9 4-4 9-4-9-9-4 9-4Z"/></g>
      <g className="flutter" transform="translate(860 280)" fill="var(--lavender-deep)" stroke="var(--paper)" strokeWidth="2"><path d="M0 0q-28-28-31-6q-2 16 27 15q-22 19-8 26q15 3 17-25q10 29 25 17q10-13-13-25q27 2 24-14q-4-19-31 12Z"/></g>
      <g className="flutter" transform="translate(140 350) scale(.7)" fill="var(--rose)" stroke="var(--paper)" strokeWidth="2"><path d="M0 0q-28-28-31-6q-2 16 27 15q-22 19-8 26q15 3 17-25q10 29 25 17q10-13-13-25q27 2 24-14q-4-19-31 12Z"/></g>
      {[[450,735,18,8],[490,758,16,7],[530,735,20,8],[570,760,15,7],[610,735,17,7]].map(([x,y,rx,ry],i)=><ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="var(--w-frame)" stroke="var(--w-frame-edge)" strokeWidth="2" transform={"rotate("+(i%2?12:-8)+" "+x+" "+y+")"}/>)}
      <g className="night-veil" opacity=".16"><rect x="180" y="100" width="1000" height="650" fill="var(--w-night)"/></g>
      {/* ---- hotspots, last so they sit above the drawing ---- */}
      {room("memory", <path d="M212 256L274 110H726L788 256Z" />, { x: tall ? 412 : 442, y: tall ? 236 : 238 })}
      {room("bedroom", <rect x="212" y="268" width="282" height="208" rx="3" />, { x: 222, y: tall ? 430 : 443 })}
      {room("study", <rect x="506" y="268" width="282" height="208" rx="3" />, { x: tall ? 688 : 706, y: tall ? 430 : 443 })}
      {room("kitchen", <rect x="212" y="486" width="576" height="218" rx="3" />, { x: 222, y: tall ? 656 : 670 })}
      <g transform={garden}>
        {room("garden", <rect x="6" y={tall ? 66 : 62} width="376" height={tall ? 210 : 236} rx="18" />, { x: tall ? 274 : 288, y: tall ? 256 : 266, size: 15 })}
      </g>
    </svg>
  );
}

function Window({ x, y, w, h, curtain }: { x: number; y: number; w: number; h: number; curtain: string }) {
  return (
    <g>
      <rect x={x - 5} y={y - 5} width={w + 10} height={h + 10} rx="5" fill="var(--w-frame)" />
      <rect x={x} y={y} width={w} height={h} rx="2" fill="var(--w-glass)" />
      <path d={`M${x} ${y + h}q${w / 3} -${h / 3} ${w / 2} -${h / 5}t${w / 2} -${h / 9}V${y + h}Z`} fill="var(--w-hill)" />
      <circle className="night-only" cx={x + w * 0.68} cy={y + h * 0.28} r="6" fill="var(--butter)" />
      <path d={`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`} stroke="var(--w-frame)" strokeWidth="4" />
      <path d={`M${x - 7} ${y - 6}h${w * 0.42}q-2 ${h * 0.5} -${w * 0.36} ${h * 0.86}h-${w * 0.08}Z M${x + w + 7} ${y - 6}h-${w * 0.42}q2 ${h * 0.5} ${w * 0.36} ${h * 0.86}h${w * 0.08}Z`} fill={`var(--${curtain})`} opacity=".92" />
      <path d={`M${x - 12} ${y - 7}h${w + 24}`} stroke="var(--w-wood-dark)" strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}
