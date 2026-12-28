import { useId } from "react";
export default function Mascot({ Icon, id }) {
  const uid = useId().replace(/:/g, ""),
    paint = (k) => "url(#" + uid + k + ")";
  return (
    <svg
      className="pd-art"
      viewBox="0 0 660 610"
      aria-hidden="true"
      fill="none"
      stroke="#092659"
      strokeWidth="5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        {[
          ["shell", "#ffffff", "#ceeaff", "#8cb6e8"],
          ["blue", "#51cdff", "#1872ed", "#0a389c"],
          ["face", "#243d7e", "#0b2250", "#040d2c"],
          ["gold", "#ffca68", "#ff813a", "#fa4d19"],
        ].map(([key, a, b, c]) => (
          <linearGradient key={key} id={uid + key} x2=".48" y2="1">
            <stop stopColor={a} />
            <stop offset=".71" stopColor={b} />
            <stop offset="1" stopColor={c} />
          </linearGradient>
        ))}
      </defs>
      <ellipse
        className="pd-shadow"
        cx="341"
        cy="557"
        rx="168"
        ry="14"
        stroke="none"
        fill="#1753b8"
        opacity=".15"
      />
      <g className="pd-stars" strokeWidth="4">
        <path
          d="M79 190q0 28 28 28-28 0-28 28 0-28-28-28 28 0 28-28M520 109q0 20 21 20-21 0-21 21 0-21-21-21 21 0 21-20"
          fill="#ffb352"
        />
        <path
          d="M132 102l-9-18m-9 34-25-14m24 33-16 4M549 447l18 17m-7-37 27 5"
          stroke="#fe7433"
          strokeWidth="8"
        />
        <path
          d="M98 426q-53 5-45 27t22-1q2-22-37-13M452 75q52-63 109 4"
          stroke="#3078db"
          strokeDasharray="7 10"
        />
      </g>
      <g className="pd-float">
        <g className="pd-board">
          <g fill={paint("gold")}>
            {[194, 435].map((x) => (
              <g key={x}>
                <circle cx={x} cy="517" r="18" />
                <circle cx={x - 3} cy="517" r="6" fill="#142e65" />
              </g>
            ))}
          </g>
          <path
            d="M113 468q33 6 77 11h233q38 0 74-17 22-9 17 9-21 35-79 36H188q-57-1-86-27-10-11 11-12Z"
            fill={paint("blue")}
          />
          <path d="M115 477q38 15 81 14h230q45 0 77-19" stroke="#abefff" strokeWidth="4" />
          <path d="M58 487h26m-54 16h94m-26 16h36" stroke="#2894ff" />
        </g>
        <path d="M271 362Q178 366 230 445M342 366q61 15 40 74" strokeWidth="48" />
        <path
          d="M270 362Q178 366 230 445M342 366q61 15 40 74"
          stroke="#48659c"
          strokeWidth="27"
          strokeDasharray="5 11"
        />
        <g fill={paint("shell")}>
          <path d="M250 400q-30 4-51 24l-2 36 65-8Z" />
          <path d="M348 412l13 50 62-10-15-40q-26-8-60 0" />
        </g>
        {[0, 158].map((x) => (
          <g key={x} transform={"translate(" + x + " 0)"}>
            <path d="M193 439q25-16 57-8l24 11q35 0 35 24 0 15-28 15h-77q-19-2-11-42Z" fill={paint("gold")} />
            <path d="M192 463q51 10 116-1v10q-3 10-24 10h-82q-15 0-10-19" fill="white" />
            <path d="M251 437l-7 9m21-5-6 9" stroke="white" />
          </g>
        ))}
        <path d="M247 292Q173 355 139 279M365 302Q432 394 494 336" strokeWidth="44" />
        <path
          d="M247 292Q173 355 139 279M365 302Q432 394 494 336"
          stroke="#446090"
          strokeWidth="29"
          strokeDasharray="5 11"
        />
        <rect x="199" y="264" width="103" height="112" rx="34" fill={paint("gold")} />
        <path d="M247 258q65-26 120 20 34 72-1 102-71 43-130-18-23-59 11-104" fill={paint("shell")} />
        <path d="M238 268q40 26 130 10l-9 22q-60 25-121-8Z" fill={paint("blue")} />
        <rect x="274" y="309" width="70" height="48" rx="15" fill="#103474" />
        <path d="M304 344v-24h11a8 8 0 0 1 0 16h-11" stroke="#7de4ff" strokeWidth="7" />
        <circle cx="304" cy="345" r="4" fill="#ff7a31" stroke="none" />
        <g className="pd-wave">
          <rect
            x="112"
            y="258"
            width="61"
            height="31"
            rx="13"
            fill={paint("blue")}
            transform="rotate(-19 143 272)"
          />
          <path
            d="M118 269q-17-11-28-38-6-19 11-18l12 11-10-26q-3-18 14-14l14 30-3-34q3-15 17-8l7 43q18-26 25-7 2 12-9 29-1 30-50 32Z"
            fill={paint("shell")}
          />
          <path d="M168 227q-34-7-32 20m-20-18 4 9" strokeWidth="4" />
        </g>
        <g className="pd-hand">
          <path
            d="M456 351q-5-13 15-31l20 11q29-24 35-9 25-13 24 5 19-13 19 6-20 53-88 36Z"
            fill={paint("shell")}
          />
          <path d="M529 322l-15 18m37-14-17 17" strokeWidth="4" />
          <path d="M447 341q15-7 37 29l-14 13q-17 3-36-29Z" fill={paint("blue")} />
        </g>
        <g className="pd-head">
          <path d="M275 102l-17-41" strokeWidth="10" />
          <circle cx="254" cy="51" r="17" fill={paint("gold")} />
          <path d="M245 47l4-4" stroke="white" strokeWidth="4" />
          <rect x="154" y="147" width="287" height="91" rx="35" fill={paint("blue")} />
          <path
            d="M178 178Q190 80 289 81q104-8 127 69 22 62-14 98-30 33-116 29-125 1-108-99"
            fill={paint("shell")}
          />
          <path d="M212 128q35-34 90-34" stroke="white" strokeWidth="10" />
          <rect x="202" y="120" width="205" height="132" rx="62" fill={paint("face")} />
          <path d="M221 164q13-30 62-31" stroke="#5a79ba" strokeWidth="5" />
          <g className="pd-gaze">
            <g className="pd-blink" fill="#85fcff" stroke="none">
              <rect x="252" y="164" width="19" height="42" rx="10" />
              <rect x="344" y="164" width="19" height="42" rx="10" />
            </g>
            <path d="M289 210q15 21 35 0" stroke="#91fbff" strokeWidth="7" />
            <path d="M239 211h12m108 0h12" stroke="#ff8b54" strokeWidth="8" />
          </g>
          <path d="M161 170q-3-75 103-99 133-23 159 83" strokeWidth="19" />
          <path d="M161 170q-3-75 103-99 133-23 159 83" stroke="#258dfb" strokeWidth="10" />
          <rect x="145" y="152" width="48" height="89" rx="22" fill={paint("blue")} />
          <rect x="147" y="170" width="23" height="52" rx="11" fill={paint("gold")} />
        </g>
        <g className="pd-toss" key={id}>
          <g transform="translate(523 232) rotate(10)">
            <rect x="-66" y="-58" width="134" height="134" rx="32" fill={paint("gold")} />
            <rect x="-71" y="-71" width="134" height="134" rx="32" fill={paint("shell")} />
            <Icon x="-40" y="-40" width="74" height="74" color="#1154c6" strokeWidth={1.8} />
          </g>
        </g>
      </g>
    </svg>
  );
}
