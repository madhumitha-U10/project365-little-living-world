import { useId, type KeyboardEvent, type ReactNode } from "react";
import { ROOM_INFO, type RoomKey, type WorldState } from "@/lib/world";
import { cn } from "@/lib/utils";

const ROOM_AREAS: Record<RoomKey, { x:number; y:number; w:number; h:number; tx:number; ty:number }> = {
  memory: { x: 410, y: 0, w: 700, h: 300, tx: 690, ty: 250 },
  bedroom: { x: 210, y: 315, w: 550, h: 285, tx: 255, ty: 560 },
  study: { x: 760, y: 315, w: 550, h: 285, tx: 1090, ty: 560 },
  kitchen: { x: 210, y: 600, w: 600, h: 310, tx: 250, ty: 865 },
  garden: { x: 810, y: 600, w: 690, h: 430, tx: 1230, ty: 980 },
};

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

/** The supplied watercolor is the entire scene. No second doll, SVG furniture, or decorative gift overlays are drawn over it. */
export function Dollhouse({ night, timeOfDay = night ? "night" : "afternoon", view, focus, onOpenRoom, className }: DollhouseProps) {
  const id = useId();
  const sourceView = view ?? (focus ? ({
    memory: "410 0 700 300",
    bedroom: "210 315 550 285",
    study: "760 315 550 285",
    kitchen: "210 600 600 310",
    garden: "810 600 690 430",
  } as Record<RoomKey,string>)[focus] : "0 0 1503 1047");
  // Legacy reward thumbnails used coordinates from a 1200 × 836 drawing.
  const box = sourceView.split(/\\s+/).map(Number);
  const viewBox = box.length === 4 && box.every(Number.isFinite) && box[2] <= 1200
    ? box.map((v, i) => v * (i % 2 === 0 ? 1503/1200 : 1047/836)).join(" ")
    : sourceView;
  const rooms: RoomKey[] = ["memory", "bedroom", "study", "kitchen", "garden"];
  const label = (key: RoomKey) => {
    const a = ROOM_AREAS[key];
    const width = Math.max(112, ROOM_INFO[key].name.length * 13 + 28);
    return (
      <g key={key} className="room-tag" pointerEvents="none">
        <rect x={a.tx - width/2} y={a.ty - 24} width={width} height="34" rx="17" fill="#fff8ee" fillOpacity=".94" stroke="#a86b54" strokeWidth="2"/>
        <text x={a.tx} y={a.ty} textAnchor="middle" fontSize="17" fontWeight="600" fill="#654536">{ROOM_INFO[key].name}</text>
      </g>
    );
  };
  const activate = (key: RoomKey) => (event: KeyboardEvent<SVGGElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    onOpenRoom?.(key);
  };
  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMid meet"
      className={cn("world-scene block w-full", night && "world-night", `world-${timeOfDay}`, className)}
      role={onOpenRoom ? "group" : "img"} aria-label="Your illustrated dollhouse and garden">
      <image href="/images/dollhouse-world.png" x="0" y="0" width="1503" height="1047" preserveAspectRatio="none"/>
      {!focus && onOpenRoom && rooms.map((key) => {
        const a = ROOM_AREAS[key];
        return (
          <g key={key} className="room-hotspot" role="button" tabIndex={0}
            aria-label={`Open the ${ROOM_INFO[key].name}`} onClick={() => onOpenRoom(key)} onKeyDown={activate(key)}>
            <rect x={a.x} y={a.y} width={a.w} height={a.h} fill="transparent" stroke="transparent" strokeWidth="5"/>
            <rect className="room-focus" x={a.x} y={a.y} width={a.w} height={a.h} rx="12"
              fill="none" stroke="transparent" strokeWidth="5"/>
            {label(key)}
          </g>
        );
      })}
    </svg>
  );
}

export function RewardPicture({ rewardKey, className }: { rewardKey: string; className?: string }) {
  const boxes: Record<string,string> = {
    "little-bed":"340 344 138 138", "little-desk":"656 354 112 112", "little-table":"432 572 152 152",
    "garden-patch":"962 652 156 156", "memory-frame":"448 138 90 90", "heart-cushion":"424 376 52 52",
    "floor-cushion":"520 402 84 84", "knitted-throw":"400 398 68 68", "plush-bunny":"350 346 68 68",
    "cushioned-stool":"380 634 66 66", "honey-candle":"234 554 50 50", "picnic-blanket":"810 706 108 108",
    "velvet-pouf":"666 194 68 68", "fairy-lights":"234 268 84 84", bookshelf:"530 306 148 148",
    "reading-lamp":"702 350 64 64", "window-plant":"646 306 80 80", "star-mobile":"352 270 96 96",
    "lavender-pillow":"394 362 74 74", "tea-shelf":"396 502 108 108", "hanging-herbs":"520 492 112 100",
    "rose-trellis":"808 562 150 150", "butterfly-house":"1086 552 120 120", "garden-lantern":"876 632 114 114",
    "memory-garland":"376 116 74 58", "golden-frame":"446 134 94 94", "artist-easel":"706 368 98 98",
    "window-seat":"234 346 108 108",
  };
  return <Dollhouse world={{decor:new Set(),books:0,blooms:0,frames:0,pinned:0,patches:0,cups:0,stars:0,color:"blush",characterRoom:null}}
    night={false} view={boxes[rewardKey] ?? "0 0 1503 1047"} className={className}/>;
}
