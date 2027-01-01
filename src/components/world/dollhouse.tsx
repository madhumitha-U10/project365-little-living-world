import type { KeyboardEvent } from "react";
import { ROOM_INFO, type RoomKey, type WorldState } from "@/lib/world";
import { cn } from "@/lib/utils";

interface DollhouseProps {
  world: Omit<WorldState, "characterRoom"> & { characterRoom: RoomKey | null };
  view?: string;
  night: boolean;
  timeOfDay?: "morning" | "afternoon" | "evening" | "night";
  stacked?: boolean;
  focus?: RoomKey;
  celebrating?: boolean;
  onOpenRoom?: (room: RoomKey) => void;
  className?: string;
}

const SPOTS: Record<RoomKey, { x: number; y: number; icon: string; color: string }> = {
  memory: { x: 500, y: 145, icon: "♡", color: "#efd4e4" },
  bedroom: { x: 285, y: 330, icon: "☾", color: "#ddd5ef" },
  study: { x: 710, y: 330, icon: "✎", color: "#d8e4cf" },
  kitchen: { x: 285, y: 575, icon: "♡", color: "#f4e4b9" },
  garden: { x: 710, y: 575, icon: "✿", color: "#cfe2c9" },
};

/** A single-character, cutaway storybook cottage. Room controls sit over their matching spaces. */
export function Dollhouse({ world, night, timeOfDay = night ? "night" : "afternoon", focus, onOpenRoom, celebrating, className }: DollhouseProps) {
  const rooms: RoomKey[] = ["memory", "bedroom", "study", "kitchen", "garden"];
  const activate = (room: RoomKey) => (event: KeyboardEvent<SVGGElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onOpenRoom?.(room);
  };

  return (
    <svg viewBox="0 0 1000 760" preserveAspectRatio="xMidYMid meet"
      className={cn("world-scene block w-full", night && "world-night", `world-${timeOfDay}`, celebrating && "character-celebrate", className)}
      role={onOpenRoom ? "group" : "img"} aria-label="A pastel storybook dollhouse with five interactive rooms and one little companion">
      <defs>
        <linearGradient id="cottage-sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f8e5e8"/><stop offset="1" stopColor="#f7f0df"/></linearGradient>
        <linearGradient id="cottage-wall" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fffaf1"/><stop offset="1" stopColor="#f0dfd7"/></linearGradient>
        <linearGradient id="roof" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#c78fa8"/><stop offset="1" stopColor="#9d718d"/></linearGradient>
        <linearGradient id="dress" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e6b7ca"/><stop offset="1" stopColor="#c78fae"/></linearGradient>
        <linearGradient id="hair" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#805747"/><stop offset="1" stopColor="#4d382f"/></linearGradient>
        <filter id="cottage-shadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="13"/></filter>
      </defs>

      <rect width="1000" height="760" rx="34" fill="url(#cottage-sky)"/>
      <circle cx="830" cy="105" r="46" fill={night ? "#f7e9b9" : "#fff0bb"} opacity=".9"/>
      {night && <g fill="#fffaf0"><circle cx="120" cy="95" r="3"/><circle cx="220" cy="150" r="2.5"/><circle cx="720" cy="70" r="3"/><circle cx="920" cy="220" r="2.5"/><path d="M150 220l5 12 12 5-12 5-5 12-5-12-12-5 12-5Z"/></g>}
      <path d="M0 640 Q190 570 360 635 T700 625 T1000 630 V760 H0Z" fill="#dce8d3"/>
      <path d="M0 690 Q200 625 420 690 T850 675 T1000 690 V760 H0Z" fill="#c7d9bf"/>

      <ellipse cx="500" cy="688" rx="365" ry="35" fill="#6f5a55" opacity=".16" filter="url(#cottage-shadow)"/>

      {/* Main cottage silhouette */}
      <path d="M125 300 L500 70 L875 300 V650 Q875 674 850 674 H150 Q125 674 125 650Z" fill="url(#cottage-wall)" stroke="#a87e83" strokeWidth="9" strokeLinejoin="round"/>
      <path d="M92 304 L500 45 L908 304 L874 337 L500 100 L126 337Z" fill="url(#roof)" stroke="#986c83" strokeWidth="8" strokeLinejoin="round"/>
      <path d="M145 310 L500 90 L855 310" fill="none" stroke="#f8dfe5" strokeWidth="9" strokeLinecap="round" opacity=".8"/>
      <path d="M500 105V674" stroke="#b88d91" strokeWidth="9"/>
      <path d="M125 430H875" stroke="#b88d91" strokeWidth="9"/>
      <path d="M125 650H875" stroke="#a87e83" strokeWidth="8"/>

      {/* Memory attic */}
      <path d="M320 222 L500 110 L680 222 V296 H320Z" fill="#f2e6ed" stroke="#c6a0ad" strokeWidth="5"/>
      <path d="M390 220 Q500 175 610 220" fill="none" stroke="#d5b6c0" strokeWidth="5"/>
      <rect x="455" y="160" width="90" height="100" rx="42" fill="#fff7ee" stroke="#b88d91" strokeWidth="6"/>
      <path d="M500 164V255M460 210H540" stroke="#d6b8c1" strokeWidth="4"/>
      <path d="M360 280h280" stroke="#c6a0ad" strokeWidth="5" strokeLinecap="round"/>
      <g fill="#d5b4c4"><circle cx="380" cy="250" r="8"/><circle cx="620" cy="250" r="8"/></g>

      {/* Bedroom */}
      <rect x="150" y="322" width="325" height="145" rx="12" fill="#f5e8ee" stroke="#d4b2c0" strokeWidth="4"/>
      <rect x="190" y="365" width="115" height="105" rx="54" fill="#fff8ef" stroke="#c99fb2" strokeWidth="7"/>
      <path d="M205 425q45-48 85 0" fill="none" stroke="#e4c4d1" strokeWidth="6"/>
      <rect x="180" y="405" width="240" height="48" rx="16" fill="#d9bfd0" stroke="#ae879f" strokeWidth="6"/>
      <rect x="195" y="382" width="210" height="48" rx="16" fill="#f6dfe8" stroke="#c99fb2" strokeWidth="5"/>
      <rect x="220" y="391" width="65" height="30" rx="10" fill="#fff8ef"/>
      <rect x="310" y="391" width="65" height="30" rx="10" fill="#fff8ef"/>
      <path d="M205 450v12m195-12v12" stroke="#ae879f" strokeWidth="9" strokeLinecap="round"/>

      {/* Study */}
      <rect x="525" y="322" width="325" height="145" rx="12" fill="#e8eee2" stroke="#b7c9ad" strokeWidth="4"/>
      <rect x="585" y="345" width="205" height="72" rx="12" fill="#fff8ed" stroke="#a9bd9e" strokeWidth="6"/>
      <path d="M687 346v70M585 381h205" stroke="#b9cbaE" strokeWidth="5"/>
      <path d="M560 445h245" stroke="#a47e72" strokeWidth="13" strokeLinecap="round"/>
      <path d="M590 450v12m185-12v12" stroke="#a47e72" strokeWidth="9" strokeLinecap="round"/>
      <rect x="620" y="418" width="120" height="26" rx="8" fill="#d9c7df" stroke="#a38eae" strokeWidth="4"/>
      <path d="M640 426h78m-78 8h55" stroke="#fff8ef" strokeWidth="4" strokeLinecap="round"/>
      <path d="M805 355v80" stroke="#a9bd9e" strokeWidth="7"/>
      <path d="M788 355q17-35 34 0" fill="#b5cba9" stroke="#91aa85" strokeWidth="4"/>

      {/* Kitchen */}
      <rect x="150" y="450" width="325" height="172" rx="12" fill="#f5edda" stroke="#d8c69c" strokeWidth="4"/>
      <rect x="180" y="500" width="250" height="75" rx="12" fill="#e9d4b5" stroke="#b99a77" strokeWidth="5"/>
      <rect x="198" y="520" width="70" height="55" rx="7" fill="#fff7e9" stroke="#c8a987" strokeWidth="4"/>
      <rect x="280" y="520" width="70" height="55" rx="7" fill="#fff7e9" stroke="#c8a987" strokeWidth="4"/>
      <rect x="362" y="520" width="48" height="55" rx="7" fill="#fff7e9" stroke="#c8a987" strokeWidth="4"/>
      <path d="M180 490h250" stroke="#b99a77" strokeWidth="10" strokeLinecap="round"/>
      <path d="M210 480q0-38 35-38t35 38" fill="#f4d8c6" stroke="#c99f88" strokeWidth="5"/>
      <path d="M245 442v-18" stroke="#c99f88" strokeWidth="5" strokeLinecap="round"/>

      {/* Garden nook */}
      <rect x="525" y="450" width="325" height="172" rx="12" fill="#e6eddf" stroke="#b7c9ad" strokeWidth="4"/>
      <path d="M565 590q40-55 80 0m-40-4v-75m-34 22q34-25 34 12m34-12q-34-25-34 12" fill="none" stroke="#87a77e" strokeWidth="7" strokeLinecap="round"/>
      <g fill="#e8b7c8"><circle cx="600" cy="500" r="12"/><circle cx="630" cy="510" r="10"/><circle cx="585" cy="525" r="9"/></g>
      <g fill="#e7c77f"><circle cx="600" cy="500" r="4"/><circle cx="630" cy="510" r="4"/><circle cx="585" cy="525" r="4"/></g>
      <path d="M690 585h120" stroke="#a77f6d" strokeWidth="9" strokeLinecap="round"/>
      <path d="M710 585v-48m80 48v-48" stroke="#a77f6d" strokeWidth="8" strokeLinecap="round"/>
      <path d="M700 535q50-35 100 0" fill="none" stroke="#d7b7a1" strokeWidth="9" strokeLinecap="round"/>

      {/* One companion, standing in front of the cottage */}
      <g className="character-breathe" transform={`translate(${({memory:0,bedroom:-230,study:230,kitchen:-230,garden:230}[world.characterRoom])} 90) scale(.72) translate(0 0)`}>
        <path d="M440 545c-15-70 20-125 62-125 55 0 77 54 58 126l-12 45H452Z" fill="url(#hair)"/>
        <ellipse cx="500" cy="488" rx="56" ry="66" fill="#efc9ac"/>
        <path d="M445 485c-8-67 25-92 62-89 44 4 62 40 52 88-11-18-24-26-37-32-24 21-49 28-77 33Z" fill="url(#hair)"/>
        <path d="M465 490q7-8 14 0m38 0q7-8 14 0" stroke="#49352f" strokeWidth="4" fill="none" strokeLinecap="round"/>
        <circle cx="472" cy="493" r="3.5" fill="#49352f"/><circle cx="514" cy="493" r="3.5" fill="#49352f"/>
        <path d="M486 511q8 9 17 0" stroke="#b96f77" strokeWidth="3" fill="none" strokeLinecap="round"/>
        <ellipse cx="455" cy="506" rx="11" ry="6" fill="#e99e9d" opacity=".55"/><ellipse cx="545" cy="506" rx="11" ry="6" fill="#e99e9d" opacity=".55"/>
        <path d="M455 552q45-28 90 0l28 91q-73 28-146 0Z" fill="url(#dress)" stroke="#a87591" strokeWidth="4"/>
        <path d="M462 566q-35 7-45 48l25 10 30-35m76-23q35 7 45 48l-25 10-30-35" fill="#efc9ac" stroke="#d9a98e" strokeWidth="4" strokeLinejoin="round"/>
        <path d="M475 644l-5 25m53-25 5 25" stroke="#efc9ac" strokeWidth="13" strokeLinecap="round"/>
        <path d="M451 668q-20 4-23 16h48q4-13-10-16m63 0q-20 4-23 16h48q4-13-10-16" fill="#8d6674"/>
        <path d="M462 438q-15-21 5-32 18-9 32 10 17-25 39-8 17 15-2 30-35 7-74 0Z" fill="#f3c6d1"/>
      </g>

      {/* Flower border and soft storybook details */}
      <g fill="#f4cbd7"><circle cx="95" cy="610" r="12"/><circle cx="125" cy="640" r="10"/><circle cx="900" cy="610" r="12"/><circle cx="930" cy="642" r="10"/></g>
      <g fill="#e8bd77"><circle cx="95" cy="610" r="4"/><circle cx="900" cy="610" r="4"/></g>
      <g fill="none" stroke="#91ad84" strokeWidth="5" strokeLinecap="round"><path d="M82 680q-8-50 18-85m-12 50q-28-10-34-34m47 15q28-20 30-44"/><path d="M918 680q8-50-18-85m12 50q28-10 34-34m-47 15q-28-20-30-44"/></g>

      {rooms.map((room) => {
        const spot = SPOTS[room];
        const active = focus === room;
        return (
          <g key={room} className="room-hotspot" role={onOpenRoom ? "button" : undefined}
            tabIndex={onOpenRoom ? 0 : undefined} aria-label={`Open ${ROOM_INFO[room].name}`}
            onClick={() => onOpenRoom?.(room)} onKeyDown={activate(room)}>
            <circle cx={spot.x} cy={spot.y} r={active ? 36 : 30} fill={spot.color} stroke="#fffaf2" strokeWidth="5" opacity=".98"/>
            <text x={spot.x} y={spot.y + 9} textAnchor="middle" fontSize="27" fill="#6b5360">{spot.icon}</text>
            <rect x={spot.x - 72} y={spot.y + 36} width="144" height="29" rx="14.5" fill="#fffaf2" stroke="#d8c4b7" strokeWidth="1.8"/>
            <text x={spot.x} y={spot.y + 56} textAnchor="middle" fontSize="13" fontWeight="600" fill="#654b50">{ROOM_INFO[room].name}</text>
          </g>
        );
      })}
      {focus && <g><rect x="365" y="18" width="270" height="42" rx="21" fill="#fffaf2" stroke="#d8c4b7" strokeWidth="2"/><text x="500" y="45" textAnchor="middle" fontSize="18" fill="#654b50" fontWeight="600">{ROOM_INFO[focus].name}</text></g>}
    </svg>
  );
}

export function RewardPicture({ rewardKey, className }: { rewardKey: string; className?: string }) {
  const tones: Record<string, string> = {
    "little-bed": "#e9c7d5", "little-desk": "#d8dfc9", "little-table": "#f0dba8",
    "garden-patch": "#c9ddc3", "memory-frame": "#dfcde8", "heart-cushion": "#e8c0cc",
    "floor-cushion": "#d8cde8", "knitted-throw": "#e8d8c4", "plush-bunny": "#e7d9c8",
    "cushioned-stool": "#d8dfc9", "honey-candle": "#f1dda9", "picnic-blanket": "#d7e5ce",
    "velvet-pouf": "#e7c7d5", "fairy-lights": "#f4e3b1", bookshelf: "#d9c9e5",
    "reading-lamp": "#f0dca6", "window-plant": "#c9ddc3", "star-mobile": "#d9c9e5",
    "lavender-pillow": "#d9c9e5", "tea-shelf": "#f0dca6", "hanging-herbs": "#c9ddc3",
    "rose-trellis": "#e8c2d0", "butterfly-house": "#d7e5ce", "garden-lantern": "#f0dca6",
    "memory-garland": "#e8c2d0", "golden-frame": "#f0dca6", "artist-easel": "#d9c9e5",
    "window-seat": "#d7e5ce",
  };
  const tone = tones[rewardKey] ?? "#ead9e2";
  return <svg viewBox="0 0 180 140" className={cn("block w-full", className)} role="img" aria-label="A little illustrated reward">
    <rect x="3" y="3" width="174" height="134" rx="22" fill="#fbf1e8"/>
    <circle cx="90" cy="68" r="45" fill={tone}/>
    <path d="M90 43c-24-25-48 8 0 42 48-34 24-67 0-42Z" fill="#fffaf2" opacity=".95"/>
    <path d="M42 112q48-18 96 0" fill="none" stroke="#b5c9a9" strokeWidth="5" strokeLinecap="round"/>
    <text x="90" y="126" textAnchor="middle" fontSize="10" fill="#806b70">little by little</text>
  </svg>;
}
