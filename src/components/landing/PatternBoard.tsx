// Static vector art keeps every dot legible, even on a projected lesson.
function Leaves({ transform }: { transform: string }) {
  return (
    <g transform={transform} stroke="#335439" fill="none" strokeLinecap="round">
      <path d="M23 12 Q87 91 93 216" strokeWidth="3" />
      {["translate(72 110) rotate(-33)", "translate(72 115) rotate(-78) scale(.77)", "translate(87 169) rotate(-67) scale(.95)", "translate(62 84) rotate(10) scale(.68)"].map(t =>
        <g key={t} transform={t}>
          <path d="M0 0 C-30 -16 -24 -69 0 -103 C6 -68 42 -28 0 0Z" fill="#d9e3c8" strokeWidth="1.8" />
          <path d="M0 3 Q-6 -45 0 -99" strokeWidth="1.6" />
          {Array.from({length:21}, (_,i) => {
            const y = i * 3.7;
            const width = 6 + Math.sin(i/20 * Math.PI) * 11;
            return <path key={i} strokeWidth=".95" d={`M-2 ${-3-y}q${-width * .85} -8 ${-width} -17 M0 ${-3-y}q${width * .9} -11 ${width * .9} -17`} />;
          })}
        </g>
      )}
    </g>
  );
}

export default function PatternBoard({hi}: {hi:boolean}) {
  // Server-rendered once. Only the foliage moves between page loads.
  const left = Math.floor(Math.random() * 111);
  const right = Math.floor(Math.random() * 111);
  return (
    <div className="relative isolate">
      <svg aria-hidden="true" viewBox="0 0 660 360" className="absolute inset-0 h-full w-full overflow-visible">
        <Leaves transform={`translate(-58 ${left - 6})`} />
        <Leaves transform={`translate(718 ${355 - right}) rotate(180)`} />
      </svg>
      <svg role="img" aria-label={hi ? "कक्षा 6, गणित में पैटर्न। त्रिभुजों में क्रम से 1, 3, 6 और 10 बिंदु हैं।" : "Class 6, Patterns in Mathematics. Four triangles made of 1, 3, 6 and 10 dots."}
        viewBox="0 0 660 360" className="relative block w-full overflow-visible drop-shadow-[0_14px_10px_rgba(55,37,14,.17)]">
        <defs>
          <radialGradient id="slate" cx=".37" cy=".36" r=".72">
            <stop stopColor="#0F5B38"/><stop offset=".8" stopColor="#14532D"/><stop offset="1" stopColor="#1A2E20"/>
          </radialGradient>
          <linearGradient id="teak" x2="0" y2="1">
            <stop stopColor="#f6d18d"/><stop offset=".17" stopColor="#c88743"/><stop offset=".48" stopColor="#d99e59"/><stop offset=".81" stopColor="#9c5a28"/><stop offset="1" stopColor="#593716"/>
          </linearGradient>
          <linearGradient id="chalk" x2="0" y2="1">
            <stop stopColor="#ede7d5"/><stop offset=".33" stopColor="#fffef7"/><stop offset="1" stopColor="#b8b5a5"/>
          </linearGradient>
          <filter id="chalkdust" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency=".48" numOctaves="3" seed="22"/>
            <feColorMatrix type="saturate" values="0"/>
          </filter>
          <filter id="timber" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency=".018 .68" numOctaves="3" seed="1"/>
            <feColorMatrix type="saturate" values="0"/>
          </filter>
          <g id="ts-rail">
            <rect width="642" height="16" rx="2" fill="url(#teak)" stroke="#805023"/>
            <rect width="642" height="15" filter="url(#timber)" opacity=".47" style={{mixBlendMode:"overlay"}}/>
            <path d="M1 3H640 M1 12H640" stroke="#ffdb99" opacity=".48"/>
          </g>
        </defs>
        <rect x="9" y="4" width="642" height="341" rx="3" fill="#734017"/>
        <rect x="22" y="18" width="616" height="322" fill="url(#slate)" stroke="#261c0c" strokeWidth="5"/>
        <rect x="23" y="19" width="614" height="320" filter="url(#chalkdust)" opacity=".27" style={{mixBlendMode:"soft-light"}}/>
        <use href="#ts-rail" transform="translate(9 4)" />
        <use href="#ts-rail" transform="translate(9 344) scale(1 -1)" />
        <use href="#ts-rail" transform="translate(9 4) rotate(90) scale(.53 -1)" />
        <use href="#ts-rail" transform="translate(651 4) rotate(90) scale(.53 1)" />
        <path d="M9 4L25 20 M651 4L635 20" stroke="#63351a" opacity=".68"/>
        <g textAnchor="middle" fill="#fffdf1" fontFamily={hi ? "inherit" : "'Chalkboard SE', 'Segoe Print', 'Comic Sans MS', cursive, serif"}>
          <text x="330" y="65" fontSize="27">{hi ? "कक्षा 6" : "Class 6"}</text>
          <path d="M282 74Q327 71 379 74" stroke="#f5efda" strokeWidth="2" fill="none"/>
          <text x="330" y="127" fontSize="40">{hi ? "गणित में पैटर्न" : "Patterns in Mathematics"}</text>
          {[1,2,3,4].map((n,i) => (
            <g key={n} transform={`translate(${117 + i*134} 249)`}>
              {Array.from({length:n}, (_,row) => (
                <g key={row} transform={`translate(0 ${(row+1-n)*24})`}>
                  {Array.from({length:row+1}, (_,k) => <circle key={k} cx={(k-row/2)*28} r="8.4"/>)}
                </g>
              ))}
              <text y="53" fontSize="34" fontWeight="600" fill="#FBBF24">{n*(n+1)/2}</text>
            </g>
          ))}
        </g>
        <rect x="1" y="338" width="658" height="18" rx="3" fill="url(#teak)" stroke="#693915"/>
        <rect x="2" y="338" width="656" height="14" filter="url(#timber)" opacity=".48" style={{mixBlendMode:"overlay"}}/>
        <path d="M3 341H657" stroke="#ffe1a0" strokeWidth="1.5"/>
        <g fill="url(#chalk)" stroke="#827658" strokeWidth=".55">
          <rect x="498" y="327" width="51" height="11" rx="3" transform="rotate(-5 520 332)" />
          <rect x="555" y="325" width="44" height="11" rx="3" transform="rotate(-12 578 330)" />
        </g>
      </svg>
    </div>
  );
}
