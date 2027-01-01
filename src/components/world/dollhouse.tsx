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
  memory: { x: 785, y: 170, icon: "♡", color: "#f3c6d1" },
  bedroom: { x: 220, y: 380, icon: "☾", color: "#d9d0ef" },
  study: { x: 780, y: 390, icon: "✎", color: "#d4dfc9" },
  kitchen: { x: 250, y: 600, icon: "♡", color: "#f5dfaa" },
  garden: { x: 760, y: 610, icon: "✿", color: "#c7dfca" },
};

/** A new standalone storybook illustration: one little companion, no house, no duplicate dolls. */
export function Dollhouse({ night, timeOfDay = night ? "night" : "afternoon", focus, onOpenRoom, celebrating, className }: DollhouseProps) {
  const rooms: RoomKey[] = ["memory", "bedroom", "study", "kitchen", "garden"];
  const activate = (room: RoomKey) => (event: KeyboardEvent<SVGGElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onOpenRoom?.(room);
  };

  return (
    <svg viewBox="0 0 1000 760" preserveAspectRatio="xMidYMid meet"
      className={cn("world-scene block w-full", night && "world-night", `world-${timeOfDay}`, celebrating && "character-celebrate", className)}
      role={onOpenRoom ? "group" : "img"} aria-label="A little illustrated companion in a dreamy flower garden">
      <defs>
        <linearGradient id="paper-sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f9e8e7"/><stop offset="1" stopColor="#f7efd9"/></linearGradient>
        <linearGradient id="dress" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#dca9c0"/><stop offset="1" stopColor="#b982a5"/></linearGradient>
        <linearGradient id="hair" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#79503f"/><stop offset="1" stopColor="#49352f"/></linearGradient>
        <filter id="soft-shadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="12"/></filter>
      </defs>
      <rect width="1000" height="760" rx="34" fill="url(#paper-sky)"/>
      <circle cx="500" cy="330" r="265" fill="#fffaf2" opacity=".68"/>
      <path d="M0 560 Q180 490 340 560 T680 550 T1000 540 V760 H0Z" fill="#dce7d1"/>
      <path d="M0 640 Q210 560 420 640 T820 620 T1000 630 V760 H0Z" fill="#c6d9bd"/>
      <ellipse cx="500" cy="686" rx="180" ry="22" fill="#826b5b" opacity=".15" filter="url(#soft-shadow)"/>
      <g fill="#fffaf2" opacity=".9"><path d="M115 150c-38-42 34-75 59-30 20-43 83-9 52 30Z"/><path d="M760 115c-30-35 29-61 49-25 17-34 67-8 42 25Z"/></g>
      <g fill="#e9b9c9"><path d="M148 250c-25-38 24-53 35-20 22-31 58 2 31 24 28 17 5 54-22 34-20 33-59 4-37-21-34-3-34-39-7-17Z"/><circle cx="178" cy="262" r="9" fill="#e4b35e"/></g>
      <g fill="#e9b9c9"><path d="M815 275c-22-34 22-48 32-18 20-27 51 2 27 22 25 15 4 48-20 30-18 29-52 4-33-18-30-3-30-34-6-16Z"/><circle cx="840" cy="285" r="8" fill="#e4b35e"/></g>
      <g stroke="#88a77f" strokeWidth="5" fill="none" strokeLinecap="round"><path d="M100 670q-8-90 22-130m-22 90q-45-22-47-55m51 30q40-33 45-66"/><path d="M900 680q12-95-20-140m18 90q42-22 45-58m-53 32q-40-33-44-66"/></g>
      <g fill="#f6dce3"><circle cx="75" cy="610" r="12"/><circle cx="105" cy="585" r="13"/><circle cx="145" cy="612" r="11"/><circle cx="878" cy="610" r="12"/><circle cx="915" cy="590" r="13"/><circle cx="945" cy="625" r="11"/></g>
      <g fill="#e6b45f"><circle cx="108" cy="585" r="5"/><circle cx="915" cy="590" r="5"/></g>
      <g className="character-breathe">
        <!-- single girl companion -->
        <path d="M405 355c-24-98 25-185 100-185 82 0 124 83 93 189l-24 92H425Z" fill="url(#hair)"/>
        <ellipse cx="504" cy="278" rx="91" ry="111" fill="#efc9ac"/>
        <path d="M414 273c-12-105 43-139 98-133 71 8 105 64 89 137-16-29-35-42-54-52-38 34-83 43-133 48Z" fill="url(#hair)"/>
        <path d="M421 255q-28 35-14 95l25-18m157-77q29 38 13 94l-25-17" fill="#654638"/>
        <path d="M466 290q11-12 22 0m34 0q11-12 22 0" stroke="#49352f" strokeWidth="5" fill="none" strokeLinecap="round"/>
        <circle cx="477" cy="294" r="4" fill="#49352f"/><circle cx="532" cy="294" r="4" fill="#49352f"/>
        <path d="M493 326q12 13 25 0" stroke="#b96f77" strokeWidth="4" fill="none" strokeLinecap="round"/>
        <ellipse cx="455" cy="316" rx="17" ry="9" fill="#e99e9d" opacity=".55"/><ellipse cx="554" cy="316" rx="17" ry="9" fill="#e99e9d" opacity=".55"/>
        <path d="M444 377q60-36 120 0l47 198q-102 50-214 0Z" fill="url(#dress)" stroke="#a87591" strokeWidth="4"/>
        <path d="M448 393q-60 5-76 72l38 15 45-45m109-42q60 5 76 72l-38 15-45-45" fill="#efc9ac" stroke="#d9a98e" strokeWidth="4" strokeLinejoin="round"/>
        <path d="M469 398q36 35 72 0" stroke="#f7dce5" strokeWidth="7" fill="none"/>
        <path d="M465 575l-9 62m91-62 10 62" stroke="#efc9ac" strokeWidth="18" strokeLinecap="round"/>
        <path d="M442 638q-26 5-30 24h60q5-19-13-24m93 0q-26 5-30 24h60q5-19-13-24" fill="#8d6674"/>
        <path d="M439 185q-25-33 7-48 28-14 44 15 26-40 59-12 26 23-3 48-50 10-107-3Z" fill="#f3c6d1"/>
        <circle cx="490" cy="155" r="8" fill="#e8adbd"/>
      </g>
      <g className="float-soft" fill="#fffaf2" stroke="#d7b7aa" strokeWidth="2">
        <rect x="300" y="160" width="100" height="126" rx="9" transform="rotate(-9 300 160)"/>
        <rect x="317" y="174" width="65" height="3" rx="2" transform="rotate(-9 317 174)" fill="#d9b9c1" stroke="none"/>
        <path d="M330 218q15-23 30 0 15-23 30 0-30 38-30 38t-30-38Z" fill="#e7b4c4" stroke="none"/>
      </g>
      <g className="float-soft" style={{ animationDelay: "1s" }}><rect x="620" y="190" width="94" height="110" rx="12" fill="#fffaf2" stroke="#c7b8d9" strokeWidth="4" transform="rotate(8 620 190)"/><path d="M645 235h45m-45 18h34" stroke="#c7b8d9" strokeWidth="4" strokeLinecap="round"/><path d="M666 211l6 10 11 2-8 8 2 11-11-5-10 5 2-11-8-8 11-2Z" fill="#e8c47e"/></g>
      <g fill="#c59baf" fontSize="28"><text x="240" y="120">✦</text><text x="720" y="155">✧</text><text x="680" y="510">♡</text><text x="310" y="500">✿</text></g>
      {rooms.map((room) => {
        const spot = SPOTS[room];
        const active = focus === room;
        return (
          <g key={room} className="room-hotspot" role={onOpenRoom ? "button" : undefined}
            tabIndex={onOpenRoom ? 0 : undefined} aria-label={`Open ${ROOM_INFO[room].name}`}
            onClick={() => onOpenRoom?.(room)} onKeyDown={activate(room)}>
            <circle cx={spot.x} cy={spot.y} r={active ? 42 : 35} fill={spot.color} stroke="#fffaf2" strokeWidth="6" />
            <text x={spot.x} y={spot.y + 10} textAnchor="middle" fontSize="30" fill="#6b5360">{spot.icon}</text>
            <rect x={spot.x - 78} y={spot.y + 42} width="156" height="34" rx="17" fill="#fffaf2" stroke="#d8c4b7" strokeWidth="2"/>
            <text x={spot.x} y={spot.y + 65} textAnchor="middle" fontSize="15" fontWeight="600" fill="#654b50">{ROOM_INFO[room].name}</text>
          </g>
        );
      })}
      {focus && <g><rect x="350" y="24" width="300" height="52" rx="26" fill="#fffaf2" stroke="#d8c4b7" strokeWidth="2"/><text x="500" y="58" textAnchor="middle" fontSize="22" fill="#654b50" fontWeight="600">{ROOM_INFO[focus].name}</text></g>}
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
