import './story.css'

const bulbs = ['#e0524a', '#f3c24f', '#5aa576', '#b98ad6', '#e0524a', '#f3c24f', '#5aa576', '#b98ad6', '#e0524a', '#f3c24f', '#5aa576', '#b98ad6', '#e0524a', '#f3c24f']

function Garland() {
  return (
    <svg className="garland" viewBox="0 0 1400 60" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 8 Q 100 52 200 14 T 400 14 T 600 14 T 800 14 T 1000 14 T 1200 14 T 1400 14" fill="none" stroke="#3d5a40" strokeWidth="2.5" />
      {bulbs.map((color, index) => {
        const x = 50 + index * 100
        const y = index % 2 === 0 ? 37 : 24
        return (
          <g key={index} className="bulb" style={{ animationDelay: `${(index * 0.37) % 2.4}s` }}>
            <rect x={x - 4} y={y - 9} width="8" height="7" rx="1.5" fill="#5c6b58" />
            <ellipse cx={x} cy={y + 6} rx="7" ry="10" fill={color} />
            <ellipse cx={x - 2.5} cy={y + 2} rx="2" ry="3.5" fill="#fff" opacity=".55" />
          </g>
        )
      })}
    </svg>
  )
}

const star = 'M0 -1 L.235 -.324 L.951 -.309 L.38 .124 L.588 .809 L0 .4 L-.588 .809 L-.38 .124 L-.951 -.309 L-.235 -.324Z'

function Illustration() {
  return (
    <svg className="story-art" viewBox="0 0 640 500" role="img" aria-labelledby="story-art-title">
      <title id="story-art-title">Illustration: a child's hand in a red Christmas sweater presses the cream top of the purple Original, which sits over a star cutter on rolled cookie dough, next to a tray of decorated holiday cookies.</title>
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8e9d8" /><stop offset="1" stopColor="#f0d6bf" /></linearGradient>
        <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24304f" /><stop offset="1" stopColor="#47557a" /></linearGradient>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d89a62" /><stop offset="1" stopColor="#b5703f" /></linearGradient>
        <linearGradient id="body" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5f4596" /><stop offset=".3" stopColor="#9a83d6" /><stop offset=".7" stopColor="#7a62b8" /><stop offset="1" stopColor="#523a84" /></linearGradient>
        <radialGradient id="dome" cx=".4" cy=".25" r=".8"><stop offset="0" stopColor="#fff6e1" /><stop offset="1" stopColor="#e6c697" /></radialGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8d9096" /><stop offset=".45" stopColor="#f1f2f4" /><stop offset="1" stopColor="#9a9da3" /></linearGradient>
        <radialGradient id="cookie" cx=".4" cy=".35" r=".8"><stop offset="0" stopColor="#f2c278" /><stop offset="1" stopColor="#cf8c45" /></radialGradient>
        <clipPath id="window"><rect x="54" y="44" width="176" height="150" rx="10" /></clipPath>
      </defs>

      <rect width="640" height="500" fill="url(#wall)" />

      {/* window with falling snow */}
      <rect x="44" y="34" width="196" height="170" rx="16" fill="#fff7ea" />
      <rect x="54" y="44" width="176" height="150" rx="10" fill="url(#night)" />
      <g clipPath="url(#window)">
        <g className="snow">
          {[[70, 60], [110, 90], [150, 55], [190, 100], [215, 70], [90, 130], [130, 160], [175, 140], [205, 175], [65, 175], [120, 30], [180, 20]].map(([x, y], index) => (
            <circle key={index} cx={x} cy={y} r={index % 3 === 0 ? 3 : 2} fill="#fff" opacity=".9" />
          ))}
        </g>
        <path d="M54 194 Q 90 170 130 182 T 230 176 V194Z" fill="#eef1f7" />
      </g>
      <path d="M142 44 V194 M54 119 H230" stroke="#fff7ea" strokeWidth="7" />
      <rect x="36" y="198" width="212" height="12" rx="6" fill="#fffaf2" />

      {/* little tree */}
      <g transform="translate(578 82) scale(.86)">
        <path d={star} transform="translate(0 -6) scale(14)" fill="#f3c24f" />
        <path d="M0 4 L34 56 H-34Z M0 34 L46 100 H-46Z M0 72 L58 146 H-58Z" fill="#3f7a55" />
        <path d="M-34 56 Q 0 70 34 56 M-46 100 Q 0 116 46 100" stroke="#e0524a" strokeWidth="3" fill="none" strokeDasharray="2 7" strokeLinecap="round" />
        <circle cx="-14" cy="48" r="5" fill="#e0524a" /><circle cx="18" cy="86" r="5" fill="#f3c24f" />
        <circle cx="-24" cy="124" r="5" fill="#b98ad6" /><circle cx="26" cy="132" r="5" fill="#e0524a" />
        <rect x="-11" y="146" width="22" height="20" fill="#8a5636" />
      </g>

      {/* table */}
      <rect y="262" width="640" height="238" fill="url(#wood)" />
      <path d="M0 262 H640" stroke="#9a5a30" strokeWidth="4" />
      <path d="M0 312 Q 160 302 320 316 T 640 308 M0 372 Q 200 360 380 378 T 640 368 M0 448 Q 150 438 330 452 T 640 444" stroke="#a86536" strokeOpacity=".35" strokeWidth="2" fill="none" />

      {/* rolling pin */}
      <g transform="rotate(-8 108 300)">
        <rect x="18" y="290" width="26" height="12" rx="6" fill="#8a5636" />
        <rect x="40" y="282" width="140" height="28" rx="14" fill="#e9c08c" />
        <rect x="176" y="290" width="26" height="12" rx="6" fill="#8a5636" />
      </g>

      {/* dough sheet with cut-outs */}
      <ellipse cx="318" cy="398" rx="250" ry="66" fill="#c78d4f" opacity=".45" />
      <ellipse cx="312" cy="390" rx="246" ry="62" fill="#f4d79e" />
      <path d={star} transform="translate(128 392) scale(30 22)" fill="#e2b877" />
      <path d={star} transform="translate(128 395) scale(26 18)" fill="#c88a4a" opacity=".55" />
      <path d="M488 362 L512 400 H464Z M488 380 L518 420 H458Z" fill="#c88a4a" opacity=".55" />
      <g fill="#fff" opacity=".7">
        <circle cx="210" cy="430" r="1.6" /><circle cx="240" cy="440" r="1.2" /><circle cx="420" cy="438" r="1.6" /><circle cx="380" cy="446" r="1.2" /><circle cx="90" cy="360" r="1.4" /><circle cx="530" cy="370" r="1.4" />
      </g>

      {/* the Original, sitting on a star cutter */}
      <g className="art-device">
        <ellipse cx="318" cy="372" rx="112" ry="20" fill="#7a4b2a" opacity=".28" />
        <path d="M228 352 l-16 14 h34 Z M408 352 l16 14 h-34 Z M318 368 l-12 10 h24 Z" fill="url(#steel)" stroke="#7d8086" strokeWidth="1.5" />
        <rect x="226" y="346" width="184" height="14" rx="3" fill="url(#steel)" stroke="#7d8086" strokeWidth="1.5" />
        <path d="M230 246 V340 A88 20 0 0 0 406 340 V246Z" fill="url(#body)" />
        <path d="M230 270 A88 20 0 0 0 406 270 M230 296 A88 20 0 0 0 406 296 M230 320 A88 20 0 0 0 406 320" stroke="#3f2b6a" strokeOpacity=".16" fill="none" />
        <path d={star} transform="translate(318 304) scale(24)" fill="#f7e6c4" opacity=".9" />
        <ellipse cx="318" cy="246" rx="88" ry="20" fill="#3f2d66" />
        <path d="M236 246 Q 236 196 318 194 Q 400 196 400 246 Q 318 266 236 246Z" fill="url(#dome)" />
      </g>

      {/* her hand, pressing */}
      <g className="art-hand">
        <path d="M468 -10 H540 L446 150 L392 118Z" fill="#c9393a" />
        <path d="M486 20 l40 22 M462 62 l40 22" stroke="#f6e7d6" strokeWidth="5" strokeDasharray="5 5" />
        <path d="M388 112 L452 148 L438 172 L374 136Z" fill="#f6e7d6" />
        <path d="M386 128 C 364 148 336 166 300 171 C 278 174 264 180 264 189 C 264 198 278 202 300 201 L 352 201 C 386 199 414 184 432 164 Z" fill="#f2c4a2" stroke="#d99e7a" strokeWidth="2" strokeLinejoin="round" />
        <path d="M290 183 H330 M292 193 H332" stroke="#d99e7a" strokeWidth="2" strokeLinecap="round" />
        <path d="M352 170 C 340 160 344 150 356 152 C 366 156 372 162 374 168" fill="#f2c4a2" stroke="#d99e7a" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g className="press-lines" stroke="#5b3f8f" strokeWidth="3.5" strokeLinecap="round">
        <path d="M232 158 l12 14 M214 186 l20 4 M262 140 l2 16" />
      </g>

      {/* cookie tray */}
      <g transform="translate(430 418)">
        <rect x="0" y="0" width="190" height="74" rx="10" fill="#c9ccd2" />
        <rect x="8" y="6" width="174" height="60" rx="7" fill="#dfe2e7" />
        <path d={star} transform="translate(44 34) scale(25)" fill="url(#cookie)" />
        <path d={star} transform="translate(44 34) scale(17)" fill="none" stroke="#fff" strokeWidth=".09" />
        <path d="M100 10 L120 40 H80Z M100 24 L126 58 H74Z" fill="#cf8c45" />
        <path d="M100 14 L116 38 H84Z M100 28 L120 54 H80Z" fill="#5aa576" />
        <circle cx="96" cy="40" r="2.4" fill="#e0524a" /><circle cx="106" cy="48" r="2.4" fill="#f3c24f" />
        <circle cx="152" cy="34" r="22" fill="url(#cookie)" />
        <circle cx="152" cy="34" r="16" fill="#f6dfe8" />
        <g fill="#e0524a"><rect x="144" y="28" width="5" height="2" rx="1" transform="rotate(30 146 29)" /><rect x="156" y="38" width="5" height="2" rx="1" /></g>
        <g fill="#5aa576"><rect x="155" y="25" width="5" height="2" rx="1" transform="rotate(-40 157 26)" /><rect x="145" y="40" width="5" height="2" rx="1" transform="rotate(60 147 41)" /></g>
      </g>

      {/* scattered sprinkles */}
      <g>
        <rect x="70" y="456" width="7" height="2.6" rx="1.3" fill="#e0524a" transform="rotate(25 73 457)" />
        <rect x="98" y="474" width="7" height="2.6" rx="1.3" fill="#5aa576" transform="rotate(-30 101 475)" />
        <rect x="390" y="480" width="7" height="2.6" rx="1.3" fill="#f3c24f" transform="rotate(70 393 481)" />
        <rect x="270" y="472" width="7" height="2.6" rx="1.3" fill="#b98ad6" transform="rotate(-10 273 473)" />
      </g>
    </svg>
  )
}

const steps = [
  { title: 'Her partner sets it', text: 'They place the Original over the cutter and hold the dough steady.' },
  { title: 'She presses', text: 'A light push on the soft top. The 4 lb weight inside does the heavy work.' },
  { title: 'They lift it together', text: 'Up comes the device, and there’s her star.' },
]

export function Story() {
  return (
    <section className="story-section" id="story">
      <Garland />
      <div className="shell story-grid">
        <figure className="story-figure" data-reveal>
          <Illustration />
        </figure>
        <div className="story-copy" data-reveal>
          <p className="section-label">Why we built it</p>
          <h2>This year, <em>she</em> cuts the stars.</h2>
          <p className="story-lede">Ask a kid their favourite part of baking cookies and you’ll hear it: pushing the cutter down and popping out a perfect shape.</p>
          <p>Our client loves baking, but pushing a cutter through dough takes more force than she has. She ended up watching from the side. So we built the Original to give her the best part back.</p>
          <ol className="story-steps">
            {steps.map((step, index) => (
              <li key={step.title}>
                <span aria-hidden="true">{index + 1}</span>
                <div><strong>{step.title}</strong><p>{step.text}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
