import { useId } from 'react'
/** Small drawn views, one per place, so no stock photos pretend to be the real thing. */
export function Scene({ art }: { art: string }) {
  const u = useId().replace(/:/g, '')
  const sky: Record<string, [string, string]> = { hills: ['#bfe0e6', '#fdf0dc'], fort: ['#ffd0a6', '#ffeeda'], ghat: ['#c9d6e4', '#eef1ea'], palms: ['#ff9f7a', '#ffe0ae'], palace: ['#f6c9a8', '#fff0d9'], plateau: ['#a9cfe0', '#f7ecd0'], plateau2: ['#c4dcec', '#fbf0e0'], forest: ['#d9e4d0', '#f4efdc'], river: ['#bcdde0', '#eef3e2'], rapids: ['#a8d3df', '#e6f2ec'], vine: ['#f3c78e', '#fdebc8'], caves: ['#e9b48c', '#f9e2c4'], city: ['#2b3a67', '#e58f6e'], lake: ['#b7cfe3', '#f3e9dc'], cove: ['#8fd0d6', '#fbeed3'] }
  const [a, b] = sky[art] ?? sky.hills
  return (
    <svg viewBox="0 0 340 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="scene">
      <defs><linearGradient id={u} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width="340" height="130" fill={`url(#${u})`} />
      {art === 'hills' && <g>
        <circle cx="262" cy="36" r="15" fill="#fff6e0" />
        <path d="M0 78 52 48l38 22 46-36 58 40 44-24 52 30 50-22v72H0Z" fill="#8fb9b0" />
        <path d="M0 96 60 72l54 20 58-30 70 32 98-26v62H0Z" fill="#5c9384" />
        <path d="M0 114c60-22 110-16 170-6s120-2 170-14v36H0Z" fill="#2f6b5d" />
        <g fill="#d8493f">{[24, 52, 80, 214, 246, 278, 306].map((x, i) => <circle key={x} cx={x} cy={118 + (i % 3) * 3} r="2.2" />)}</g>
      </g>}
      {art === 'ghat' && <g>
        <path d="M0 70 70 40l46 34 60-44 52 38 60-26 52 26v62H0Z" fill="#9db3bd" />
        <path d="M0 92c50-26 90-8 130-2s90-34 210-10v50H0Z" fill="#6c8f86" />
        <path d="M0 108h340v22H0Z" fill="#44695f" />
        <path d="M0 104h340" stroke="#d9d2c4" strokeWidth="3" />
        {[40, 90, 140, 190, 240, 290].map(x => <path key={x} d={`M${x} 104v18`} stroke="#d9d2c4" strokeWidth="4" />)}
        <g fill="#ff4f17"><rect x="120" y="91" width="34" height="11" rx="3" /><rect x="157" y="91" width="34" height="11" rx="2" /><rect x="194" y="91" width="34" height="11" rx="2" /></g>
        <g fill="#fff2df">{[126, 136, 146, 163, 173, 183, 200, 210, 220].map(x => <rect key={x} x={x} y="94" width="5" height="4" />)}</g>
        <path d="M0 62c60 8 100-6 170 2s110-4 170 2" stroke="#fff" strokeOpacity=".65" strokeWidth="9" fill="none" />
      </g>}
      {art === 'fort' && <g>
        <circle cx="76" cy="58" r="17" fill="#ff8a4c" />
        <path d="M0 76h340v54H0Z" fill="#5fa3ad" />
        <g transform="translate(-34 0)"><path d="M176 76v-20h9v-6h9v6h18v-10h9v-6h10v6h9v10h22v-6h9v6h9v20Z" fill="#7a5a4a" />
        <path d="M150 80c30-8 110-8 142 0Z" fill="#5c4338" /></g>
        <path d="M56 84h40M50 91h52M60 98h32" stroke="#ffc49b" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M0 112c70-14 150 6 340-8v26H0Z" fill="#e9cfa4" />
      </g>}
      {art === 'palms' && <g>
        <circle cx="206" cy="66" r="22" fill="#fff0c4" />
        <path d="M0 78h340v52H0Z" fill="#3f8c94" />
        <path d="M182 86h48M174 93h64M190 100h34" stroke="#ffe6b8" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M0 110c90-16 180 8 340-6v26H0Z" fill="#f0d3a0" />
        {[[112, 112, 1], [146, 114, .75]].map(([x, y, k]) => <g key={x} transform={`translate(${x} ${y}) scale(${k})`} stroke="#274b43" fill="none" strokeLinecap="round"><path d="M0 0c2-28 6-48 14-68" strokeWidth="5" /><path d="M14-68c-14-12-28-8-36 4M14-68c-6-16-20-20-32-14M14-68c4-16 18-22 30-14M14-68c14-8 28-2 34 10M14-68c6 4 14 14 14 26" strokeWidth="5" /></g>)}
      </g>}
      {art === 'palace' && <g>
        <circle cx="64" cy="40" r="14" fill="#fff4dc" />
        <path d="M0 98h340v32H0Z" fill="#86a08f" />
        <g fill="#a5563d"><rect x="116" y="66" width="120" height="36" /><rect x="162" y="38" width="28" height="64" /><path d="M158 40 176 16l18 24Z" /><path d="M112 68c4-16 24-16 28 0ZM212 68c4-16 24-16 28 0Z" /></g>
        <g fill="#ffe2b9">{[124, 142, 202, 220].map(x => <path key={x} d={`M${x} 98V82a5 5 0 0 1 10 0v16Z`} />)}<circle cx="176" cy="54" r="6" /><path d="M170 102V84a6 6 0 0 1 12 0v18Z" /></g>
        <path d="M0 112c80-10 220 8 340-4v22H0Z" fill="#5f8078" />
      </g>}
      {(art === 'plateau' || art === 'plateau2') && <g transform={art === 'plateau2' ? 'translate(340 0) scale(-1 1)' : undefined}>
        <path d="M0 74 60 56h44l30 16 40-10h70l36 14 60-12v66H0Z" fill="#a9b9a0" />
        <path d="M70 100c14-30 24-42 34-46h126c12 4 24 18 40 46Z" fill="#8a7a58" /><path d="M104 54h126c6 2 10 6 14 10H92c4-5 8-9 12-10Z" fill="#b9a56e" />
        <path d="M96 78h148M86 90h170" stroke="#75663f" strokeWidth="2" strokeDasharray="22 9" />
        {art === 'plateau2' && <g><path d="M70 100c14-30 24-42 34-46h126c12 4 24 18 40 46Z" fill="#6f9068" /><path d="M104 54h126c6 2 10 6 14 10H92c4-5 8-9 12-10Z" fill="#a9bd74" /></g>}
        <path d="M0 104c70-16 130-6 190-4s100-8 150-2v32H0Z" fill={art === 'plateau2' ? '#7fb0c2' : '#5d7f58'} /><path d="M150 130c4-14 26-16 20-28" stroke={art === 'plateau2' ? '#d3e8ee' : '#e9dcb8'} strokeWidth="4" fill="none" />
        {art === 'plateau' && <path d="M150 54v-9h5v4h6v-4h5v4h6v-4h5v9Z" fill="#6b5b3a" />}
      </g>}
      {art === 'forest' && <g>
        <path d="M0 70 66 46l60 22 54-30 62 30 98-22v84H0Z" fill="#a7bf9f" />
        {[[20, 98, 34], [58, 104, 40], [96, 96, 32], [236, 98, 38], [276, 104, 44], [318, 96, 34]].map(([x, y, h]) => <g key={x}><path d={`M${x} ${y}v20`} stroke="#5a4634" strokeWidth="4" /><ellipse cx={x} cy={y - h / 3} rx={h / 2.2} ry={h / 1.9} fill="#4f7d56" /></g>)}
        <path d="M0 114h340v16H0Z" fill="#b5673f" /><path d="M128 130c10-14 30-22 40-46 4 24 26 34 44 46Z" fill="#c9764a" />
        <circle cx="170" cy="46" r="11" fill="#ffb36b" />
      </g>}
      {(art === 'river' || art === 'rapids') && <g>
        <path d="M0 66 80 34l54 28 50-30 70 32 86-22v88H0Z" fill="#8fb3a1" /><path d="M0 84c60-20 110 0 160-4s110-20 180-4v54H0Z" fill="#5b8d6c" />
        <path d="M150 78c40 6-20 18 20 26s-40 14-30 26h120c-10-14-50-16-40-26s-40-16-50-26Z" fill="#4e9fb5" />
        {art === 'river' ? <g><path d="M84 112l22-28 22 28Z" fill="#ff8a4c" /><path d="M106 84v28h8Z" fill="#c95a22" /><path d="M250 112l16-20 16 20Z" fill="#f4d58a" /></g> : <g><path d="M160 108c10 8 44 8 54 0l-4 10c-12 5-34 5-46 0Z" fill="#ff5a1f" />{[172, 186, 200].map(x => <g key={x}><circle cx={x} cy="99" r="4" fill="#f3c9a0" /><path d={`M${x - 5} 111c0-9 10-9 10 0Z`} fill="#20408f" /></g>)}<path d="M150 118c8-4 12 4 20 0M206 120c8-4 12 4 20 0M160 90c6-3 9 3 15 0" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" /></g>}
      </g>}
      {art === 'vine' && <g>
        <circle cx="196" cy="48" r="17" fill="#fff3cf" /><path d="M0 74c60-22 120-16 180-6s110-8 160-2v64H0Z" fill="#c79a5c" />
        {[0, 1, 2, 3].map(i => <path key={i} d={`M${-20 - i * 6} ${84 + i * 12}C80 ${74 + i * 12} 230 ${90 + i * 12} 360 ${78 + i * 12}`} stroke={i % 2 ? '#4f7a3f' : '#66914d'} strokeWidth={8 + i * 2} fill="none" />)}
        {[60, 110, 160, 210, 260].map((x, i) => <g key={x} fill="#6b3a78">{[[0, 0], [5, 0], [2.5, 4.5]].map(([a, b]) => <circle key={a} cx={x + a} cy={100 + (i % 2) * 14 + b} r="2.8" />)}</g>)}
      </g>}
      {art === 'caves' && <g>
        <path d="M0 58c50-24 110-28 170-26s120 6 170 22v76H0Z" fill="#b57648" /><path d="M0 74c60-16 120-20 170-18s110 4 170 16v58H0Z" fill="#9c6039" />
        <path d="M112 108V74h14l6-10h76l6 10h14v34Z" fill="#c98d5c" /><path d="M150 64l20-20 20 20Z" fill="#c98d5c" />
        <g fill="#4d2c1c">{[120, 142, 164, 186, 208].map(x => <path key={x} d={`M${x} 108V86h12v22Z`} />)}<circle cx="170" cy="57" r="4" />{[40, 72, 264, 296].map(x => <path key={x} d={`M${x} 108V92a8 8 0 0 1 16 0v16Z`} />)}</g>
        <path d="M0 108h340v22H0Z" fill="#dcb07c" />
      </g>}
      {art === 'city' && <g>
        <circle cx="222" cy="66" r="14" fill="#ffd9a8" />
        <path d="M0 96V66h22v-14h20v20h18V44h20v26h24V58h18v38ZM340 96V62h-20V48h-22v24h-18V56h-22v40Z" fill="#3a4a7c" />
        <g fill="#1f2a50"><rect x="132" y="50" width="76" height="46" /><path d="M128 50h84v-5h-84ZM140 45v-8h10v8ZM190 45v-8h10v8ZM156 45v-6c0-14 28-14 28 0v6Z" /></g>
        <path d="M156 96V74a14 14 0 0 1 28 0v22Z" fill="#e58f6e" /><g fill="#ffcf8a">{[140, 192].map(x => <path key={x} d={`M${x} 96V80a4 4 0 0 1 8 0v16Z`} />)}{[28, 66, 92, 286, 306, 326].map(x => <rect key={x} x={x} y="74" width="4" height="5" />)}</g>
        <path d="M0 96h340v34H0Z" fill="#33508a" /><path d="M150 104h40M140 112h60M156 120h28" stroke="#ffb98a" strokeWidth="2.5" strokeLinecap="round" />
      </g>}
      {art === 'lake' && <g>
        <path d="M0 72 58 40l50 28 62-40 58 38 52-26 60 28v60H0Z" fill="#8ea6b8" /><path d="M0 86c70-18 120-10 170-8s120-10 170-2v20H0Z" fill="#6b8f77" />
        <path d="M0 94h340v36H0Z" fill="#86b3c8" /><path d="M170 96 128 130h84Z" fill="#a9cbd9" /><path d="M92 104h36M210 108h44M130 118h30" stroke="#dcecf2" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M184 106h34l-6 8h-22Z" fill="#7a4a2c" /><path d="M200 106V88l12 14Z" fill="#fff7e8" />
      </g>}
      {art === 'cove' && <g>
        <path d="M0 78h340v52H0Z" fill="#3f97a3" /><path d="M200 78c30-26 80-34 140-34v50c-60 2-110-2-140-16Z" fill="#5d8f5c" />
        <path d="M0 112c60-18 120-22 180-16s110-6 160-12v46H0Z" fill="#f2d8a4" />
        <g fill="#e06a3b"><rect x="142" y="80" width="50" height="22" /><path d="M138 80h58l-8-10h-42Z" /><path d="M156 70c0-24 22-24 22 0Z" /><path d="M166 50h2v-9h9l-3 3 3 3h-9Z" /></g><path d="M161 102V90a6 6 0 0 1 12 0v12Z" fill="#7b2f14" />
        <path d="M20 94h40M60 102h36" stroke="#d6f0ee" strokeWidth="2.5" strokeLinecap="round" />
      </g>}
    </svg>
  )
}
