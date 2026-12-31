/** Floating storybook ornaments, flower boxes and animated achievement parcels. */
export function WhimsicalDetails() {
  const flower = (x: number, y: number, color: string, scale = 1) => <g key={`f${x}-${y}`} transform={`translate(${x} ${y}) scale(${scale})`} className="sway-up">
    <g fill={color}><ellipse cy="-6" rx="3.5" ry="6"/><ellipse cy="-6" rx="3.5" ry="6" transform="rotate(72)"/><ellipse cy="-6" rx="3.5" ry="6" transform="rotate(144)"/><ellipse cy="-6" rx="3.5" ry="6" transform="rotate(216)"/><ellipse cy="-6" rx="3.5" ry="6" transform="rotate(288)"/></g><circle r="2.8" fill="var(--butter-deep)"/></g>;
  const sparkle = (x: number, y: number, scale = 1) => <path key={`s${x}-${y}`} d="M0-8L2-2 8 0 2 2 0 8-2 2-8 0-2-2Z" transform={`translate(${x} ${y}) scale(${scale})`} fill="var(--w-gold)" className="twinkle"/>;
  return <g pointerEvents="none" aria-hidden="true">
    <path d="M280 126Q390 174 500 142T720 126" fill="none" stroke="var(--rose)" strokeWidth="2.5" strokeDasharray="2 5"/>
    {Array.from({length:9},(_,i)=><path key={i} d="M0 0h18l-9 17Z" transform={`translate(${306+i*48} ${132+Math.sin(i/8*Math.PI)*22})`} fill={["var(--rose)","var(--butter)","var(--lavender)"][i%3]}/>)}
    {[270,660,290,690].map((x,i)=><g key={i} transform={`translate(${x} ${i<2?378:588})`}><path d="M-28 0h56l-5 13h-46Z" fill="var(--w-wood)"/>{[0,1,2,3,4].map(n=><g key={n} transform={`translate(${-19+n*9} -2)`}><path d="M0 0v-13" stroke="var(--w-leaf-dark)" strokeWidth="2"/><circle cy="-15" r="4" fill={n%2?"var(--rose)":"var(--lavender-deep)"}/><circle cx="-4" cy="-10" r="3" fill="var(--w-leaf)"/><circle cx="4" cy="-10" r="3" fill="var(--w-leaf)"/></g>)}</g>)}
    <g className="gift-bob" transform="translate(166 696)"><rect x="-17" y="-22" width="34" height="25" rx="4" fill="var(--lavender-deep)" stroke="var(--paper)" strokeWidth="2"/><path d="M0 -22v25M-17 -13h34" stroke="var(--butter)" strokeWidth="4"/><path d="M0 -22q-17-17-18-5q0 9 18 5q17-17 18-5q0 9-18 5Z" fill="var(--rose)"/></g>
    <g className="gift-bob" style={{animationDelay:"-1.8s"}} transform="translate(1120 700)"><rect x="-18" y="-23" width="36" height="26" rx="4" fill="var(--rose)" stroke="var(--paper)" strokeWidth="2"/><path d="M0 -23v26M-18 -13h36" stroke="var(--butter)" strokeWidth="4"/><path d="M0 -23q-16-17-17-5q0 9 17 5q16-17 17-5q0 9-17 5Z" fill="var(--lavender)"/></g>
    <g className="sway"><path d="M350 280v26M370 280v17M390 280v30" stroke="var(--w-gold)" strokeWidth="1.5"/><path d="M350 314l4 7-4 7-4-7ZM370 301l4 7-4 7-4-7ZM390 314l4 7-4 7-4-7Z" fill="var(--butter)"/></g>
    {[[190,310],[488,238],[804,310],[790,464],[190,650],[780,680],[1060,590],[920,180],[270,90]].map(([x,y],i)=>sparkle(x,y,.45+(i%3)*.18))}
    {flower(194,470,"var(--rose)",.7)}{flower(794,470,"var(--lavender-deep)",.7)}{flower(188,704,"var(--butter)",.8)}{flower(794,704,"var(--rose)",.8)}
    <g className="firefly-drift">{[[120,420],[860,350],[1030,520],[900,120],[160,610]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="3.5" fill="var(--butter)" className="twinkle"/>)}</g>
  </g>;
}