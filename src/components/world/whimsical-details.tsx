/** Hand-drawn storybook garden, tiny keepsakes and floating fairytale ornaments. */
export function WhimsicalDetails() {
  const flower = (x: number, y: number, color: string, scale = 1) => (
    <g key={`flower-${x}-${y}`} transform={`translate(${x} ${y}) scale(${scale})`} className="sway-up">
      <g fill={color} stroke="var(--paper)" strokeWidth=".65">
        {[0,72,144,216,288].map((angle) => <ellipse key={angle} cy="-6" rx="4.1" ry="6.2" transform={`rotate(${angle})`} />)}
      </g>
      <circle r="3" fill="var(--butter-deep)" /><circle cx="-1" cy="-1" r="1" fill="var(--paper)" opacity=".8"/>
    </g>
  );
  const sparkle = (x: number, y: number, scale = 1) => (
    <path key={`sparkle-${x}-${y}`} d="M0-8L2-2 8 0 2 2 0 8-2 2-8 0-2-2Z" transform={`translate(${x} ${y}) scale(${scale})`} fill="var(--w-gold)" className="twinkle"/>
  );
  const vine = (x: number, y: number, flip = false) => (
    <g key={`vine-${x}`} transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} className="sway-up">
      <path d="M0 0C18 12 3 28 22 39S25 64 42 72" fill="none" stroke="var(--w-leaf-dark)" strokeWidth="3" strokeLinecap="round"/>
      <path d="M8 12q-17-12-18 2q10 12 18-2M19 31q18-15 23-2q-9 12-23 2M28 50q-18-13-20 1q9 12 20-1M39 67q16-13 21-1q-9 12-21 1" fill="var(--w-leaf)" stroke="var(--w-leaf-dark)" strokeWidth="1"/>
      {flower(3,8,"var(--rose)",.62)}{flower(25,43,"var(--lavender-deep)",.55)}
    </g>
  );
  return (
    <g pointerEvents="none" aria-hidden="true">
      {/* Delicate bunting and a little attic garland */}
      <path d="M280 126Q390 174 500 142T720 126" fill="none" stroke="var(--rose)" strokeWidth="2.5" strokeDasharray="2 5"/>
      {Array.from({length:9},(_,i)=><path key={i} d="M0 0h18l-9 17Z" transform={`translate(${306+i*48} ${132+Math.sin(i/8*Math.PI)*22})`} fill={["var(--rose)","var(--butter)","var(--lavender)"][i%3]} stroke="var(--paper)" strokeWidth="1"/> )}
      {/* Flowering vines climb the cottage edges */}
      {vine(202,318)}{vine(796,318,true)}
      {/* Window boxes: little leaves, blossoms and trailing stems */}
      {[270,660,290,690].map((x,i)=><g key={i} transform={`translate(${x} ${i<2?378:588})`}>
        <path d="M-31 0h62l-6 14h-50Z" fill="var(--w-wood)" stroke="var(--w-wood-dark)" strokeWidth="1.5"/>
        <path d="M-26 2q26 7 52 0" fill="none" stroke="var(--paper)" strokeWidth="2" opacity=".7"/>
        {[0,1,2,3,4].map(n=><g key={n} transform={`translate(${-20+n*10} -2)`}>
          <path d="M0 0v-15" stroke="var(--w-leaf-dark)" strokeWidth="2"/>
          <path d="M0-7q-10-9-12 0q7 8 12 0M0-10q9-10 12-1q-6 8-12 1" fill="var(--w-leaf)" stroke="var(--w-leaf-dark)" strokeWidth=".8"/>
          {flower(0,-17,n%2?"var(--rose)":"var(--lavender-deep)",.58)}
        </g>)}
      </g>)}
      {/* A winding stepping-stone path and tiny cottage garden details */}
      <path d="M430 716q-32 18-15 35t-9 29M548 716q25 16 10 31t15 30" fill="none" stroke="var(--w-wood-dark)" strokeWidth="2" strokeDasharray="3 7" opacity=".45"/>
      {[[454,746,13,6],[484,770,16,7],[520,746,12,6],[550,779,15,7],[575,750,11,5]].map(([x,y,rx,ry],i)=><ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="var(--w-frame)" stroke="var(--w-frame-edge)" strokeWidth="1.5" transform={`rotate(${i%2?12:-10} ${x} ${y})`}/>)}
      {/* Mushroom pair, toadstool and tiny snail */}
      <g transform="translate(100 720)">
        <path d="M-7 0q-3-24 5-28q10 4 8 28Z" fill="var(--paper)" stroke="var(--w-wood-dark)" strokeWidth="1.5"/>
        <path d="M-21-25q2-19 20-19t22 19q-20 9-42 0Z" fill="var(--rose)" stroke="var(--w-wood-dark)" strokeWidth="1.5"/>
        <circle cx="-9" cy="-31" r="3" fill="var(--paper)"/><circle cx="7" cy="-28" r="3.5" fill="var(--paper)"/>
        <path d="M19 0q-2-13 8-14q9 0 9 14Z" fill="var(--paper)" stroke="var(--w-wood-dark)" strokeWidth="1.2"/>
        <path d="M14-12q3-12 13-12t14 12q-13 6-27 0Z" fill="var(--butter)" stroke="var(--w-wood-dark)" strokeWidth="1.2"/>
        <path d="M-29 4q12-8 25 0" fill="none" stroke="var(--w-leaf-dark)" strokeWidth="2" strokeLinecap="round"/>
      </g>
      <g transform="translate(746 716)">
        <path d="M0 0q-8-13 4-19q13-4 15 8q-1 10-12 8" fill="var(--butter)" stroke="var(--w-wood-dark)" strokeWidth="1.4"/>
        <path d="M5-3q-4-10 5-12q8 0 7 8q-1 5-7 5" fill="none" stroke="var(--rose)" strokeWidth="2"/>
        <path d="M17-1l7-5M18 0l7 2" stroke="var(--w-wood-dark)" strokeWidth="1.2" strokeLinecap="round"/>
        <circle cx="21" cy="-7" r="1.3" fill="var(--w-ink)"/>
      </g>
      {/* Gift parcels with patterned paper and soft ribbons */}
      <g className="gift-bob" transform="translate(166 696)">
        <rect x="-18" y="-23" width="36" height="26" rx="4" fill="var(--lavender-deep)" stroke="var(--paper)" strokeWidth="2"/>
        <path d="M-13-18h26M-13-11h26M-13-4h26" stroke="var(--paper)" strokeWidth="1.3" opacity=".65"/>
        <path d="M0-23v26M-18-13h36" stroke="var(--butter)" strokeWidth="4"/>
        <path d="M0-23q-18-18-19-5q0 9 19 5q18-18 19-5q0 9-19 5Z" fill="var(--rose)" stroke="var(--paper)" strokeWidth="1"/>
        <circle cx="0" cy="-22" r="3" fill="var(--butter)"/>
      </g>
      <g className="gift-bob" style={{animationDelay:"-1.8s"}} transform="translate(1120 700)">
        <rect x="-19" y="-24" width="38" height="27" rx="4" fill="var(--rose)" stroke="var(--paper)" strokeWidth="2"/>
        <path d="M-14-18h28M-14-10h28M-14-3h28" stroke="var(--paper)" strokeWidth="1.3" opacity=".65"/>
        <path d="M0-24v27M-19-14h38" stroke="var(--butter)" strokeWidth="4"/>
        <path d="M0-24q-17-18-18-5q0 9 18 5q17-18 18-5q0 9-18 5Z" fill="var(--lavender)" stroke="var(--paper)" strokeWidth="1"/>
      </g>
      {/* Hanging stars and tiny paper lanterns */}
      <g className="sway">
        <path d="M350 280v26M370 280v17M390 280v30" stroke="var(--w-gold)" strokeWidth="1.5"/>
        <path d="M350 314l4 7-4 7-4-7ZM370 301l4 7-4 7-4-7ZM390 314l4 7-4 7-4-7Z" fill="var(--butter)"/>
      </g>
      <g className="sway-up">
        <path d="M846 408v26M866 408v18M886 408v26" stroke="var(--w-gold)" strokeWidth="1.3"/>
        <path d="M838 435q8-9 16 0q-1 12-8 15q-7-3-8-15M858 426q8-9 16 0q-1 12-8 15q-7-3-8-15M878 435q8-9 16 0q-1 12-8 15q-7-3-8-15" fill="var(--butter)" stroke="var(--w-wood-dark)" strokeWidth="1"/>
      </g>
      {/* Butterflies */}
      <g className="flutter" transform="translate(852 244)">
        <path d="M0 0q-23-25-25-7q-1 13 22 11q-20 14-8 21q13 4 14-19q8 23 20 14q9-10-9-19q22 2 20-12q-3-17-25 11Z" fill="var(--lavender-deep)" stroke="var(--paper)" strokeWidth="1.5"/>
        <path d="M0-5v20" stroke="var(--w-ink)" strokeWidth="1.2"/>
      </g>
      <g className="flutter" style={{animationDelay:"-2.6s"}} transform="translate(158 420) scale(.72)">
        <path d="M0 0q-23-25-25-7q-1 13 22 11q-20 14-8 21q13 4 14-19q8 23 20 14q9-10-9-19q22 2 20-12q-3-17-25 11Z" fill="var(--w-gold)" stroke="var(--paper)" strokeWidth="1.5"/>
      </g>
      {/* Little bird silhouettes in the open sky */}
      <g fill="none" stroke="var(--w-leaf-dark)" strokeWidth="2.4" strokeLinecap="round" opacity=".7">
        <path d="M1010 206q8-9 16 0q8-9 16 0M1060 228q6-7 12 0q6-7 12 0"/>
      </g>
      {[[190,310],[488,238],[804,310],[790,464],[190,650],[780,680],[1060,590],[920,180],[270,90],[610,80],[1040,350]].map(([x,y],i)=>sparkle(x,y,.42+(i%3)*.16))}
      {flower(194,470,"var(--rose)",.7)}{flower(794,470,"var(--lavender-deep)",.7)}{flower(188,704,"var(--butter)",.8)}{flower(794,704,"var(--rose)",.8)}
      <g className="firefly-drift">{[[120,420],[860,350],[1030,520],[900,120],[160,610],[720,90],[1100,450]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="3.5" fill="var(--butter)" className="twinkle"/>)}</g>
    </g>
  );
}
