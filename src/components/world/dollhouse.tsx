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

      {/* ---- sky and hills ---- */}
      <rect x="-20" y="-20" width="1240" height="1140" fill={`url(#${id}sky)`} />
      <rect className="sky-time-wash" x="-20" y="-20" width="1240" height="580" />
      <g className="day-only">
        <circle cx={tall ? 270 : 128} cy={tall ? 74 : 118} r="54" fill="var(--butter)" opacity=".45" />
        <circle cx={tall ? 270 : 128} cy={tall ? 74 : 118} r="36" fill="var(--w-gold)" />
      </g>
      <g className="night-only">
        <path d="M150 74a42 42 0 1 0 20 74a48 48 0 0 1-20-74Z" fill="var(--butter)" transform={tall ? "translate(110 -44)" : undefined} />
        {Array.from({ length: Math.min(30, 9 + Math.floor(world.stars / 12)) }, (_, i) => (
          <path key={i} className="twinkle" transform={`translate(${tall ? 190 + ((i * 197) % 620) : 30 + ((i * 317) % 1140)} ${22 + ((i * 83) % 215)}) scale(${0.7 + (i % 4) * 0.2})`} d="M0-7L1.8-1.8 7 0 1.8 1.8 0 7-1.8 1.8-7 0-1.8-1.8Z" fill="var(--butter)" />
        ))}
      </g>
      <g className="drift" fill="var(--w-cloud)">
        <path d="M900 150a24 24 0 0 1 8-47a37 37 0 0 1 68-8a29 29 0 0 1 42 55Z" />
        <path d="M20 268a18 18 0 0 1 8-35a28 28 0 0 1 52-6a22 22 0 0 1 30 41Z" />
      </g>
      <path d="M-20 600C150 500 330 560 520 590S920 480 1220 590V820H-20Z" fill="var(--w-hill-far)" />
      <path d="M-20 676C180 610 380 650 600 672S1010 600 1220 652V830H-20Z" fill="var(--w-hill)" />
      <path d="M-20 716C200 698 900 696 1220 712V1140H-20Z" fill="var(--w-grass)" />
      <path d="M430 712C450 750 470 780 440 806H560C580 780 540 748 545 712Z" fill="var(--w-frame-edge)" opacity={tall ? 0 : 0.8} />

      {/* ---- apple tree and letterbox ---- */}
      <g>
        <ellipse cx="94" cy="722" rx="62" ry="9" fill="var(--w-shadow)" />
        <path d="M84 722C90 660 84 620 78 580M94 720C96 660 104 630 122 592" stroke="var(--w-wood-dark)" strokeWidth="15" strokeLinecap="round" fill="none" />
        <g className="sway-up">
          <circle cx="58" cy="558" r="47" fill="var(--w-leaf)" /><circle cx="126" cy="552" r="51" fill="var(--w-leaf)" />
          <circle cx="92" cy="502" r="56" fill="var(--w-leaf)" /><path d="M54 494c12-24 36-32 58-24M106 548c16-14 36-12 48 2" stroke="var(--w-hill-far)" strokeWidth="5" fill="none" strokeLinecap="round" opacity=".55" />
          {[[52, 556], [118, 518], [132, 568], [82, 482], [84, 566]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="7" fill="var(--rose)" />)}
        </g>
        <path d="M168 720v-44" stroke="var(--w-wood-dark)" strokeWidth="6" />
        <path d="M150 676v-15a13 13 0 0 1 13-13h20a10 10 0 0 1 10 10v18Z" fill="var(--sky-deep)" /><path d="M158 662h18" stroke="var(--sky)" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* ---- house shell ---- */}
      <ellipse cx="500" cy="722" rx="326" ry="12" fill="var(--w-shadow)" />
      <path d="M640 78V34h40v62Z" fill="var(--w-roof-dark)" /><rect x="633" y="26" width="54" height="13" rx="4" fill="var(--w-frame)" />
      <g className="float-soft" fill="var(--w-cloud)"><circle cx="664" cy="14" r="7" /><circle cx="676" cy="2" r="10" /></g>
      <path d="M166 270Q190 206 250 105Q500 -56 750 105Q810 206 834 270Q800 286 766 267Q730 287 694 267Q650 286 610 267Q560 286 520 267Q480 286 440 267Q390 286 350 267Q310 286 270 267Q220 286 166 270Z" fill={`url(#${id}tiles)`} stroke="var(--w-roof-dark)" strokeWidth="5" strokeLinejoin="round" />
      <path d="M198 260Q250 117 280 112H720Q750 117 802 260Z" fill="var(--w-frame)" stroke="var(--w-frame-edge)" strokeWidth="3" />
      <path d="M205 252Q500 286 795 252" fill="none" stroke="var(--rose)" strokeWidth="7" strokeLinecap="round" />
      {Array.from({ length: 19 }, (_, i) => <g key={`roof-flower-${i}`} className="sway-up" transform={`translate(${230 + i * 30} ${244 + Math.sin(i / 18 * Math.PI) * 9})`}><circle r="4" fill="var(--paper)" /><circle cx="-4" cy="-3" r="3.5" fill="var(--rose)" /><circle cx="4" cy="-3" r="3.5" fill="var(--lavender)" /><circle cy="4" r="3.5" fill="var(--butter)" /></g>)}
      <rect x="200" y="256" width="600" height="456" rx="24" fill="var(--w-frame)" stroke="var(--w-wood-dark)" strokeWidth="5" />
      <path d="M500 257V712" stroke="var(--w-wood)" strokeWidth="9" opacity=".75" />
      <path d="M216 264h568M216 476h568M216 704h568" stroke="var(--paper)" strokeWidth="4" strokeDasharray="3 9" opacity=".8" />
      <path d="M200 262V712M800 262V712" stroke="var(--w-frame-edge)" strokeWidth="3" />
      <rect x="186" y="704" width="628" height="17" rx="7" fill="var(--w-frame-edge)" />
      <circle cx="500" cy="72" r="20" fill="var(--w-frame)" /><circle cx="500" cy="72" r="14" fill="var(--w-glass)" /><path d="M500 58v28M486 72h28" stroke="var(--w-frame)" strokeWidth="3" />

      {/* ---- memory wall (attic) ---- */}
      <g>
        <path d="M214 256L276 112H724L786 256Z" fill="var(--w-floor)" />
        <path d="M240 228L288 118H712L760 228Z" fill={`url(#${id}dots)`} />
        <path d="M240 228H760" stroke="var(--w-frame)" strokeWidth="6" />
        {has("memory-garland") && (
          <g>
            <path d="M296 124Q400 160 500 134T704 124" stroke="var(--w-wood-dark)" strokeWidth="1.6" fill="none" />
            {[[330, 134], [378, 144], [430, 145], [560, 128], [610, 133], [658, 132]].map(([x, y], i) => (
              <path key={i} d={`M${(x ?? 0) - 8} ${y}h16l-8 15Z`} fill={fill(PETALS[i % 4])} />
            ))}
          </g>
        )}
        {Array.from({ length: Math.min(world.frames, 8) }, (_, i) => {
          const spots = [[330, 168], [392, 174], [576, 170], [636, 176], [360, 204], [430, 200], [548, 204], [676, 202]] as const;
          const [x, y] = spots[i] ?? [330, 168];
          return (
            <g key={i} className="appear">
              <g transform={`translate(${x} ${y}) rotate(${((i * 7) % 9) - 4})`}>
                <rect x="-19" y="-14" width="38" height="28" rx="2" fill="var(--paper)" stroke="var(--w-wood-dark)" strokeWidth="2.5" />
                <rect x="-14" y="-9" width="28" height="18" fill={fill(["sky", "peach", "sage", "blush"][i % 4])} />
                <path d="M-14 9l9-10 7 7 5-4 7 7Z" fill="var(--sage-deep)" opacity=".7" />
                {i < world.pinned && <circle cy="-14" r="4" fill="var(--w-gold)" stroke="var(--butter-deep)" />}
              </g>
            </g>
          );
        })}
        {has("memory-frame") && (
          <g><rect x="466" y="152" width="54" height="62" rx="4" fill="var(--paper)" stroke="var(--w-wood)" strokeWidth="6" />
            <path d="M493 193c-22-14-10-28 0-17c10-11 22 3 0 17Z" fill="var(--rose)" /></g>
        )}
        {has("golden-frame") && <rect x="459" y="145" width="68" height="76" rx="7" fill="none" stroke="var(--w-gold)" strokeWidth="6" />}
        <path d="M282 220h54v28h-54Z" fill="var(--w-wood)" /><path d="M279 220a30 15 0 0 1 60 0Z" fill="var(--w-wood-light)" /><rect x="304" y="219" width="10" height="12" rx="2" fill="var(--w-gold)" />
        {has("velvet-pouf") && (
          <g><ellipse cx="700" cy="250" rx="30" ry="4" fill="var(--w-shadow)" /><path d="M674 226q26-9 52 0q8 12 0 22q-26 6-52 0q-8-10 0-22Z" fill="var(--rose)" /><path d="M700 224q-15 11-13 25M700 224q15 11 13 25M700 224v26" stroke="var(--blush-deep)" strokeWidth="1.500" fill="none" opacity=".6" /><circle cx="700" cy="224" r="3" fill="var(--blush-deep)" /></g>
        )}
        {doll("memory", 604, 251, 0.98)}
        <path className="night-veil" d="M214 256L276 112H724L786 256Z" fill="var(--w-night)" />
        <ellipse className="window-light" cx="494" cy="180" rx="225" ry="88" fill={`url(#${id}glow)`} />
      </g>

      {/* ---- bedroom ---- */}
      <g>
        <rect x="212" y="268" width="282" height="208" fill="var(--w-floor)" />
        <path d="M212 268h282l-20 14H232Z" fill="var(--w-frame-edge)" />
        <path d="M212 268l20 14v158l-20 36Z M494 268l-20 14v158l20 36Z" fill="var(--blush)" /><path d="M212 268l20 14v158l-20 36Z" fill="var(--rose)" opacity=".28" />
        <rect x="232" y="282" width="242" height="158" fill={`url(#${id}floral)`} />
        <rect x="232" y="431" width="242" height="9" fill="var(--w-frame)" />
        <Window x={256} y={302} w={62} h={72} curtain="lavender" />
        {has("window-seat") && (
          <g><rect x="246" y="406" width="88" height="38" rx="5" fill="var(--w-wood)" /><rect x="242" y="396" width="96" height="15" rx="7" fill="var(--sage-deep)" /><rect x="248" y="378" width="24" height="21" rx="6" fill="var(--butter)" transform="rotate(-8 260 390)" /></g>
        )}
        <ellipse cx="330" cy="462" rx="86" ry="10" fill="var(--paper)" opacity=".85" /><ellipse cx="330" cy="462" rx="70" ry="7" fill="none" stroke="var(--rose)" strokeWidth="2" strokeDasharray="4 4" />
        {has("little-bed") && (
          <g>
            <path d="M462 462V368a22 22 0 0 1 16-8v102Z M346 462v-52h10v52Z" fill="var(--w-wood-dark)" />
            <rect x="352" y="418" width="114" height="34" rx="6" fill="var(--w-wood)" />
            <rect x="352" y="398" width="112" height="30" rx="11" fill="var(--paper)" />
            <rect x="428" y="386" width="36" height="21" rx="9" fill="var(--paper)" stroke="var(--w-frame-edge)" />
            {has("knitted-throw") && (
              <g><path d="M424 414h22v36h-22Z" fill="var(--lavender-deep)" /><path d="M424 420h22M424 430h22M424 440h22" stroke="var(--butter)" strokeWidth="3.4" /><path d="M426 450v6M431 450v6M436 450v6M441 450v6M445 450v6" stroke="var(--lavender-deep)" strokeWidth="2" /></g>
            )}
            {has("lavender-pillow") && <rect x="414" y="382" width="29" height="23" rx="9" fill="var(--lavender-deep)" transform="rotate(-14 428 394)" />}
            <path d="M350 412q0-14 14-14h58v42h-72Z" fill="var(--sky)" />
            {Array.from({ length: Math.min(12, world.patches) }, (_, i) => (
              <rect key={i} x={352 + (i % 6) * 11.6} y={i < 6 ? 401 : 419} width="10.6" height="16.5" rx="2" fill={fill(["rose", "butter", "sage", "lavender", "peach"][(i * 2 + Math.floor(i / 6)) % 5])} />
            ))}
            {has("heart-cushion") && <g><path d="M450 415c-21-13-12-28 0-18c12-10 21 5 0 18Z" fill="var(--rose)" stroke="var(--blush-deep)" strokeWidth="1.6" strokeLinejoin="round" /><path d="M441 401q2-4 6-2" stroke="var(--paper)" strokeWidth="1.8" fill="none" strokeLinecap="round" /></g>}
            {has("plush-bunny") && (
              <g><path d="M377 377C367 358 373 350 379 354C383 358 383 368 382 376M387 377C389 356 397 350 400 356C402 363 394 372 391 379" fill="var(--paper)" stroke="var(--w-wood)" strokeWidth="1.5" /><ellipse cx="384" cy="398" rx="12" ry="10" fill="var(--paper)" stroke="var(--w-wood)" strokeWidth="1.5" /><circle cx="384" cy="383" r="10.500" fill="var(--paper)" stroke="var(--w-wood)" strokeWidth="1.5" /><circle cx="380" cy="382" r="1.500" fill="var(--w-ink)" /><circle cx="388" cy="382" r="1.500" fill="var(--w-ink)" /><path d="M382 386h4l-2 2Z" fill="var(--rose)" /><path d="M377 392l7 3 7-3v6l-7-3-7 3Z" fill="var(--sky-deep)" /></g>
            )}
            <path d="M350 440h72" stroke="var(--paper)" strokeWidth="3" strokeDasharray="4 4" />
          </g>
        )}
        {has("star-mobile") && (
          <g className="sway">
            <path d="M400 282v20M366 304h68M368 304v20M390 304v32M412 304v16M432 304v28" stroke="var(--w-wood-dark)" strokeWidth="1.6" fill="none" />
            {[[368, 330], [390, 342], [412, 326], [432, 338]].map(([x, y]) => <path key={x} transform={`translate(${x} ${y})`} d="M0-9l2.6 5.6 6.2.7-4.6 4.2 1.3 6.1L0 3.6-5.5 6.6l1.3-6.1-4.6-4.2 6.2-.7Z" fill="var(--w-gold)" />)}
          </g>
        )}
        {has("fairy-lights") && (
          <g><path d="M234 285Q274 308 314 287T394 287T472 285" stroke="var(--w-leaf-dark)" strokeWidth="1.8" fill="none" />
            {[[246, 291], [262, 296], [280, 297], [298, 293], [330, 283], [350, 281], [371, 282], [410, 291], [430, 293], [452, 290]].map(([x, y], i) => <circle key={x} className="twinkle" cx={x} cy={y} r="4" fill={fill(["w-gold", "rose", "butter"][i % 3])} stroke="var(--paper)" strokeWidth="1" />)}</g>
        )}
        {doll("bedroom", 316, 463)}
        <rect className="night-veil" x="212" y="268" width="282" height="208" fill="var(--w-night)" />
        <ellipse className="window-light" cx="390" cy="386" rx="118" ry="96" fill={`url(#${id}glow)`} />
      </g>

      {/* ---- study ---- */}
      <g>
        <rect x="506" y="268" width="282" height="208" fill="var(--w-floor)" />
        <path d="M506 268h282l-20 14H526Z" fill="var(--w-frame-edge)" />
        <path d="M506 268l20 14v158l-20 36Z M788 268l-20 14v158l20 36Z" fill="var(--sage)" /><path d="M788 268l-20 14v158l20 36Z" fill="var(--sage-deep)" opacity=".22" />
        <rect x="526" y="282" width="242" height="158" fill={`url(#${id}stripes)`} />
        <rect x="526" y="431" width="242" height="9" fill="var(--w-frame)" />
        <Window x={656} y={300} w={58} h={66} curtain="butter" />
        {has("window-plant") && (
          <g className="sway-up"><path d="M684 356C676 338 666 342 660 332M685 356C684 336 688 334 690 324M686 356C694 340 704 344 710 336M685 356c-8-10-16-8-22-8M686 356c8-8 16-8 22-6" stroke="var(--w-leaf-dark)" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M674 354h22l-3 17h-16Z" fill="var(--w-roof)" /></g>
        )}
        <ellipse cx="642" cy="463" rx="96" ry="10" fill="var(--lavender)" /><ellipse cx="642" cy="463" rx="80" ry="7" fill="none" stroke="var(--paper)" strokeWidth="2" />
        {has("bookshelf") ? (
          <g>
            <rect x="534" y="310" width="82" height="140" rx="4" fill="var(--w-wood-dark)" />
            <rect x="540" y="316" width="70" height="128" fill="var(--w-wood)" />
            {[0, 1, 2].map((row) => (
              <g key={row}>
                {Array.from({ length: Math.max(0, Math.min(8, world.books - row * 8)) }, (_, i) => {
                  const height = 24 + ((i * 5 + row * 3) % 9);
                  return <rect key={i} x={542 + i * 8.4} y={354 + row * 42 - height} width="7.4" height={height} rx="1.2" fill={fill(BOOK_COLORS[(i + row * 2) % 6])} />;
                })}
                <rect x="537" y={354 + row * 42} width="76" height="6" fill="var(--w-wood-dark)" />
              </g>
            ))}
          </g>
        ) : (
          <g>
            <rect x="542" y="372" width="66" height="7" rx="2" fill="var(--w-wood-dark)" /><path d="M550 379v9M600 379v9" stroke="var(--w-wood-dark)" strokeWidth="4" />
            {Array.from({ length: Math.min(7, world.books) }, (_, i) => <rect key={i} x={545 + i * 8.6} y={344 + (i % 3) * 2} width="7.6" height={28 - (i % 3) * 2} rx="1.2" fill={fill(BOOK_COLORS[i % 6])} />)}
          </g>
        )}
        {has("little-desk") && (
          <g>
            <path d="M676 410v46M748 410v46" stroke="var(--w-wood-dark)" strokeWidth="6" /><rect x="666" y="402" width="92" height="10" rx="4" fill="var(--w-wood)" /><rect x="708" y="412" width="40" height="17" rx="2" fill="var(--w-wood-light)" /><circle cx="728" cy="420" r="2.4" fill="var(--w-wood-dark)" />
            <path d="M684 400l26-4 4 6h-30Z" fill="var(--paper)" stroke="var(--w-frame-edge)" />
            {has("reading-lamp") && <g><path d="M740 402v-20l-10-10" stroke="var(--butter-deep)" strokeWidth="3.4" fill="none" strokeLinecap="round" /><path d="M716 378l12-15 12 10-10 10Z" fill="var(--w-gold)" /><rect x="731" y="398" width="18" height="5" rx="2" fill="var(--butter-deep)" /></g>}
          </g>
        )}
        {has("artist-easel") && (
          <g><path d="M758 382l-13 80M768 382l13 80M763 380v70" stroke="var(--w-wood-dark)" strokeWidth="4" strokeLinecap="round" /><rect x="742" y="376" width="42" height="50" rx="2" fill="var(--paper)" stroke="var(--w-wood)" strokeWidth="2" /><circle cx="757" cy="392" r="7" fill="var(--w-gold)" /><path d="M745 422c8-20 20-12 24-20l12 20Z" fill="var(--rose)" /><path d="M745 423c14-10 24-6 36 0Z" fill="var(--sage-deep)" /></g>
        )}
        {has("floor-cushion") && (
          <g><ellipse cx="562" cy="466" rx="34" ry="5" fill="var(--w-shadow)" /><path d="M530 454q-1-14 14-14h36q15 0 14 14q0 12-14 12h-36q-14 0-14-12Z" fill="var(--w-gold)" /><path d="M531 453q31 8 62 0" stroke="var(--butter-deep)" strokeWidth="2" fill="none" /><path d="M548 445l5 3M576 445l-5 3M562 443v4" stroke="var(--butter-deep)" strokeWidth="1.8" strokeLinecap="round" /><circle cx="562" cy="449" r="2.600" fill="var(--blush-deep)" /></g>
        )}
        {doll("study", 640, 464)}
        <rect className="night-veil" x="506" y="268" width="282" height="208" fill="var(--w-night)" />
        <ellipse className="window-light" cx="712" cy="392" rx="112" ry="92" fill={`url(#${id}glow)`} />
      </g>

      {/* ---- kitchen ---- */}
      <g>
        <rect x="212" y="486" width="576" height="218" fill="var(--w-wood-light)" />
        <path d="M232 668L212 704M330 668l-14 36M430 668l-6 36M530 668l4 36M640 668l14 36M768 668l20 36M222 686h556" stroke="var(--w-floor)" strokeWidth="3" />
        <path d="M212 486h576l-20 14H232Z" fill="var(--w-frame-edge)" />
        <path d="M212 486l20 14v168l-20 36Z M788 486l-20 14v168l20 36Z" fill="var(--butter)" /><path d="M212 486l20 14v168l-20 36Z" fill="var(--butter-deep)" opacity=".2" />
        <rect x="232" y="500" width="536" height="168" fill="var(--cream)" /><rect x="232" y="582" width="536" height="86" fill={`url(#${id}checks)`} />
        <Window x={284} y={520} w={74} h={62} curtain="rose" />
        <g>
          <rect x="242" y="606" width="150" height="70" rx="4" fill="var(--sky)" /><rect x="236" y="598" width="162" height="11" rx="4" fill="var(--w-wood)" />
          <path d="M296 612v60" stroke="var(--sky-deep)" strokeWidth="1.5" opacity=".5" /><circle cx="286" cy="636" r="3" fill="var(--sky-deep)" /><circle cx="306" cy="636" r="3" fill="var(--sky-deep)" />
          <rect x="332" y="616" width="52" height="52" rx="5" fill="var(--paper)" /><rect x="339" y="632" width="38" height="25" rx="4" fill="var(--w-ink)" opacity=".7" /><rect x="342" y="642" width="32" height="12" rx="3" fill="var(--w-gold)" opacity=".7" /><path d="M342 624h32" stroke="var(--rose)" strokeWidth="3" strokeDasharray="4 5" strokeLinecap="round" />
          <path d="M340 598v-13q0-14 18-14t18 14v13Z" fill="var(--rose)" /><path d="M376 586l13-9" stroke="var(--rose)" strokeWidth="6" strokeLinecap="round" /><circle cx="358" cy="569" r="4" fill="var(--w-wood-dark)" />
          <path className="steam" d="M390 570c-5-7 6-9 0-17" stroke="var(--w-cloud)" strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
        {has("tea-shelf") && (
          <g><rect x="402" y="560" width="96" height="7" rx="2" fill="var(--w-wood-dark)" />
            {["rose", "sage-deep", "butter-deep", "lavender-deep"].map((color, i) => <g key={color}><rect x={407 + i * 22} y="538" width="17" height="22" rx="3" fill={fill(color)} /><rect x={406 + i * 22} y="534" width="19" height="6" rx="2" fill="var(--paper)" /><rect x={410 + i * 22} y="547" width="11" height="7" rx="1" fill="var(--paper)" opacity=".8" /></g>)}
            {[412, 440, 468, 490].map((x) => <path key={x} d={`M${x} 567v5a5 5 0 0 0 5 5`} stroke="var(--w-wood-dark)" strokeWidth="2" fill="none" />)}</g>
        )}
        {has("hanging-herbs") && (
          <g><path d="M524 512h104" stroke="var(--w-wood-dark)" strokeWidth="4" strokeLinecap="round" />
            {[540, 576, 612].map((x, i) => <g key={x} className="sway"><path d={`M${x} 512v16`} stroke="var(--w-wood-dark)" strokeWidth="2" /><path d={`M${x} 526c-16 6-14 28-8 36M${x} 526c16 6 14 28 8 36M${x} 526v40`} stroke={i === 1 ? "var(--lavender-deep)" : "var(--w-leaf)"} strokeWidth="6" fill="none" strokeLinecap="round" /></g>)}</g>
        )}
        <g>
          <path d="M684 674v-76a34 34 0 0 1 68 0v76Z" fill="var(--w-frame)" /><path d="M692 674v-74a26 26 0 0 1 52 0v74Z" fill="var(--sage-deep)" /><path d="M701 616v-14a17 17 0 0 1 34 0v14Z" fill="var(--w-glass)" /><circle cx="735" cy="640" r="3.4" fill="var(--w-gold)" /><rect x="680" y="673" width="76" height="9" rx="4" fill="var(--rose)" />
        </g>
        {has("honey-candle") && (
          <g><circle className="window-light" cx="258" cy="574" r="34" fill={`url(#${id}glow)`} /><rect x="250" y="582" width="16" height="16" rx="3" fill="var(--butter-deep)" /><rect x="252" y="586" width="12" height="7" rx="1" fill="var(--butter)" /><path className="sway-up" d="M258 566c6 7 5 14 0 14s-6-7 0-14Z" fill="var(--w-gold)" stroke="var(--rose)" strokeWidth="1.5" /></g>
        )}
        {has("cushioned-stool") && (
          <g><path d="M401 658l-5 36M425 658l5 36M399 678h28" stroke="var(--w-wood-dark)" strokeWidth="5" strokeLinecap="round" /><rect x="392" y="642" width="42" height="17" rx="8" fill="var(--rose)" /><path d="M396 653q17 5 34 0" stroke="var(--blush-deep)" strokeWidth="1.700" fill="none" /><circle cx="413" cy="648" r="2.200" fill="var(--blush-deep)" /></g>
        )}
        {has("little-table") && (
          <g>
            <ellipse cx="508" cy="692" rx="70" ry="7" fill="var(--w-shadow)" />
            <path d="M508 642v46M486 690h44" stroke="var(--w-wood-dark)" strokeWidth="9" strokeLinecap="round" />
            <path d="M436 640h144l-12 21q-60 10-120 0Z" fill="var(--paper)" /><path d="M443 652q65 12 130 0" stroke="var(--rose)" strokeWidth="2" fill="none" strokeDasharray="3 4" />
            <ellipse cx="508" cy="639" rx="74" ry="11" fill="var(--paper)" stroke="var(--w-frame-edge)" />
            <path d="M501 634l-4-22h22l-4 22Z" fill="var(--sky)" /><path d="M508 612v-14M504 612l-8-11M512 612l8-11" stroke="var(--w-leaf)" strokeWidth="2" /><circle cx="508" cy="596" r="6" fill="var(--rose)" /><circle cx="495" cy="600" r="5" fill="var(--w-gold)" /><circle cx="521" cy="600" r="5" fill="var(--lavender-deep)" />
            {Array.from({ length: Math.min(6, world.cups) }, (_, i) => {
              const x = [462, 546, 480, 530, 446, 564][i] ?? 462;
              return <g key={i} className="appear"><path d={`M${x - 7} 627h14v7q0 6-7 6t-7-6Z`} fill={fill(["rose", "sage-deep", "lavender-deep", "butter-deep", "sky-deep", "rose"][i])} /><path d={`M${x + 7} 629q6 3 0 7`} stroke="var(--w-wood-dark)" strokeWidth="1.6" fill="none" /></g>;
            })}
          </g>
        )}
        {doll("kitchen", 634, 696, 1.05)}
        <rect className="night-veil" x="212" y="486" width="576" height="218" fill="var(--w-night)" />
        <ellipse className="window-light" cx="508" cy="596" rx="245" ry="112" fill={`url(#${id}glow)`} />
      </g>

      {/* ---- garden ---- */}
      <g transform={garden}>
        <g fill="var(--w-frame)" stroke="var(--w-frame-edge)" strokeWidth="1.5">
          <rect x="14" y="178" width="362" height="8" /><rect x="14" y="206" width="362" height="8" />
          {Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${18 + i * 25} 228v-62l7-8 7 8v62Z`} />)}
        </g>
        {has("rose-trellis") && (
          <g>
            <path d="M24 228V116a34 34 0 0 1 68 0v112M24 140h68M24 168h68M24 196h68M47 86v142M69 86v142" stroke="var(--w-wood)" strokeWidth="4" fill="none" />
            <path d="M28 226C16 180 50 170 32 128S62 84 88 102M90 226c14-40-20-56-2-92" stroke="var(--w-leaf)" strokeWidth="6" fill="none" strokeLinecap="round" />
            {[[30, 204], [40, 168], [32, 134], [50, 94], [78, 92], [90, 130], [84, 164], [92, 200], [58, 118]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="8" fill={i % 2 ? "var(--blush)" : "var(--rose)"} /><circle cx={x} cy={y} r="3" fill="var(--blush-deep)" /></g>)}
          </g>
        )}
        {has("butterfly-house") && (
          <g><path d="M346 232V132" stroke="var(--w-wood-dark)" strokeWidth="7" /><rect x="326" y="96" width="40" height="46" rx="3" fill="var(--sky)" /><path d="M318 98l28-26 28 26Z" fill="var(--w-roof)" /><path d="M337 108v24M346 108v24M355 108v24" stroke="var(--sky-deep)" strokeWidth="3" strokeLinecap="round" />
            <g className="flutter"><path d="M304 122c-13-14-20 2-2 6c-16 4-6 16 3 4c7 12 18 2 4-4c18-6 8-20-5-6Z" fill="var(--lavender-deep)" /></g>
            <g className="flutter" style={{ animationDelay: "-3s" }}><path d="M250 92c-10-11-16 2-2 5c-12 3-4 12 3 3c5 9 14 2 3-3c14-5 6-15-4-5Z" fill="var(--w-gold)" /></g></g>
        )}
        <ellipse cx="232" cy="254" rx="142" ry="25" fill="var(--w-leaf-dark)" opacity=".35" />
        {has("garden-patch") && (
          <g>
            <ellipse cx="232" cy="250" rx="134" ry="22" fill="var(--w-soil)" /><path d="M116 246q116-22 232 0M112 257q120 18 240 0" stroke="var(--w-wood-dark)" strokeWidth="2" fill="none" opacity=".5" />
            {world.blooms === 0 && <g><path className="sway-up" d="M232 250v-15c-3-9-13-9-15-7c1 8 8 11 15 8c0-10 8-14 16-12c0 8-7 14-16 12" stroke="var(--w-leaf-dark)" strokeWidth="2.5" fill="var(--w-leaf)" /></g>}
            {Array.from({ length: Math.min(18, world.blooms) }, (_, i) => {
              const x = 232 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 13.6;
              const y = 246 + ((i * 7) % 13);
              const h = 26 + ((i * 11) % 24);
              const color = fill(PETALS[i % PETALS.length]);
              return (
                <g key={i} className="sway-up" style={{ animationDelay: `${-(i % 5)}s` }}>
                  <path d={`M${x} ${y}v${-h}M${x} ${y - 7}q-9-2-9-10M${x} ${y - 11}q9-2 9-10`} stroke="var(--w-leaf-dark)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
                  {i % 3 === 1 ? <path d={`M${x - 8} ${y - h - 9}l4 4 4-6 4 6 4-4v8q0 8-8 8t-8-8Z`} fill={color} /> : (
                    <g fill={color}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={x} cy={y - h - 6} rx="4.4" ry="6" transform={`rotate(${a} ${x} ${y - h})`} />)}<circle cx={x} cy={y - h} r="3.6" fill="var(--butter-deep)" /></g>
                  )}
                </g>
              );
            })}
          </g>
        )}
        {has("garden-lantern") && (
          <g><path d="M112 262v-92q0-14 13-14" stroke="var(--w-ink)" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M125 156v7M114 163h22l3 25h-28Z" fill="var(--w-gold)" stroke="var(--w-ink)" strokeWidth="3" strokeLinejoin="round" /><circle className="window-light" cx="125" cy="178" r="66" fill={`url(#${id}glow)`} /></g>
        )}
        {has("picnic-blanket") && (
          <g><path d="M22 262h88l-10 30H6Z" fill="var(--paper)" /><path d="M42 262l-10 30M66 262l-6 30M90 262l-4 30M18 271h89M14 281h89" stroke="var(--rose)" strokeWidth="5" opacity=".75" /><path d="M8 264q0-9 9-9h20q9 0 9 9q0 9-9 9H17q-9 0-9-9Z" fill="var(--lavender-deep)" /><path d="M11 265q16 5 32 0" stroke="var(--lavender)" strokeWidth="1.8" fill="none" /></g>
        )}
        {doll("garden", 74, 284, 1.02)}
      </g>

      <WhimsicalDetails />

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
