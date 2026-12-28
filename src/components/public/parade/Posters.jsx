import {
  PanelsTopLeft,
  Bot,
  PenTool,
  Clapperboard,
  Smartphone,
  ChartNoAxesCombined,
  CodeXml,
  ContactRound,
  ShieldCheck,
  Headset,
  Cloud,
  Gamepad2,
  Boxes,
} from "lucide-react";
const ink = "#092656",
  orange = "#ff813d",
  blue = "#2182ff",
  pale = "#c1e5ff";
export default function Posters({ Icon }) {
  let art;
  if (Icon === PanelsTopLeft || Icon === CodeXml)
    art = (
      <>
        <rect x="14" y="27" width="180" height="132" rx="12" fill={pale} />
        <rect x="9" y="19" width="180" height="132" rx="12" fill={Icon === CodeXml ? ink : "white"} />
        <path d="M9 46h180" stroke={Icon === CodeXml ? "white" : ink} />
        {[24, 37, 50].map((x, i) => (
          <circle key={x} cx={x} cy="33" r="4" stroke="none" fill={i ? blue : orange} />
        ))}
        {Icon === CodeXml ? (
          <>
            <path d="M36 73l16 14-16 14" stroke={orange} strokeWidth="8" />
            <path d="M70 100h68" stroke="#81ffff" strokeWidth="10" className="pd-trace" />
          </>
        ) : (
          <>
            <rect x="26" y="62" width="60" height="70" rx="6" fill={blue} />
            <circle cx="55" cy="96" r="16" fill={orange} />
            <path d="M104 73h62m-62 17h39m-39 17h26" />
            <path className="pd-pointer" d="M129 98l12 54 11-14 15 22 13-10-18-22 19-6Z" fill={orange} />
          </>
        )}
      </>
    );
  else if (Icon === Bot)
    art = (
      <>
        <path d="M100 58V24" />
        <circle cx="100" cy="22" r="11" fill={orange} />
        <rect x="9" y="82" width="184" height="44" rx="15" fill={orange} />
        <rect x="24" y="48" width="152" height="105" rx="42" fill={pale} />
        <rect x="36" y="60" width="128" height="76" rx="32" fill={ink} />
        <path d="M69 85v16m60-16v16" stroke="#72faff" strokeWidth="12" className="pd-boteyes" />
        <path d="M87 111q13 14 26 0" stroke="white" />
      </>
    );
  else if (Icon === PenTool)
    art = (
      <>
        <path
          d="M22 138Q5 48 85 80T179 31"
          fill="none"
          strokeWidth="13"
          stroke="white"
          className="pd-trace"
        />
        <g className="pd-pointer">
          <path d="M74 144l14-72 50 40Z" fill={pale} />
          <path d="M74 144l27-32" />
          <circle cx="103" cy="109" r="8" fill={blue} />
          <path d="M82 73l19-21 54 43-19 22Z" fill={orange} />
          <path d="M101 52l32-38 53 43-31 38Z" fill={blue} />
        </g>
      </>
    );
  else if (Icon === Clapperboard)
    art = (
      <>
        <rect x="22" y="62" width="156" height="95" rx="8" fill={ink} />
        <g className="pd-clap">
          <rect x="22" y="38" width="156" height="25" rx="4" />
          {[36, 70, 104, 138].map((x) => (
            <path key={x} d={"M" + x + " 60l17-20"} strokeWidth="14" strokeLinecap="butt" />
          ))}
        </g>
        <path d="M84 80v60l48-30Z" fill={orange} />
      </>
    );
  else if (Icon === Smartphone)
    art = (
      <>
        <rect x="53" y="6" width="95" height="168" rx="18" fill={ink} />
        <rect x="59" y="12" width="83" height="156" rx="14" fill={pale} />
        <path d="M92 20h18M87 159h28" />
        <g className="pd-pointer">
          <rect x="14" y="46" width="106" height="41" rx="12" />
          <circle cx="35" cy="66" r="10" fill={orange} />
          <path d="M56 67h44" />
          <rect x="87" y="99" width="96" height="38" rx="10" fill={blue} />
          <path d="M110 118h44" stroke="white" />
        </g>
      </>
    );
  else if (Icon === ChartNoAxesCombined)
    art = (
      <>
        {[42, 75, 112].map((h, j) => (
          <rect
            key={h}
            x={22 + j * 55}
            y={156 - h}
            width="36"
            height={h}
            rx="5"
            fill={[pale, blue, orange][j]}
            className="pd-column"
            style={{ animationDelay: j * 0.14 + "s" }}
          />
        ))}
        <path d="M22 89l40-43 24 9 36-39" stroke="white" strokeWidth="8" className="pd-trace" fill="none" />
      </>
    );
  else if (Icon === ContactRound)
    art = (
      <>
        <rect x="20" y="18" width="160" height="144" rx="20" fill={orange} />
        <rect x="14" y="11" width="160" height="144" rx="20" />
        <circle cx="92" cy="65" r="27" fill={pale} />
        <path d="M42 134q8-36 50-36t49 36Z" fill={blue} />
        <g className="pd-pointer">
          <circle cx="154" cy="124" r="30" fill={orange} />
          <path d="M142 124l9 8 16-19" />
        </g>
      </>
    );
  else if (Icon === ShieldCheck)
    art = (
      <>
        <path d="M100 8l72 27q0 103-72 135Q28 136 28 35Z" />
        <path d="M100 27l54 19q-4 73-54 102-52-29-54-102Z" fill={blue} />
        <path d="M72 84l21 23 37-47" className="pd-trace" stroke="white" fill="none" strokeWidth="13" />
      </>
    );
  else if (Icon === Headset)
    art = (
      <>
        <path d="M31 103C17 -12 185 -11 169 103" fill="none" strokeWidth="20" />
        <path d="M31 103C17 -12 185 -11 169 103" fill="none" stroke="white" strokeWidth="10" />
        <path d="M169 108q3 58-64 48" fill="none" />
        {[12, 142].map((x) => (
          <rect x={x} key={x} y="76" width="46" height="62" rx="16" fill={orange} />
        ))}
        <rect x="83" y="147" width="40" height="19" rx="9" fill={pale} />
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={"M" + (82 + i * 18) + " 113v-" + [34, 62, 40][i]}
            stroke="white"
            strokeWidth="10"
            className="pd-column"
            style={{ animationDelay: i * 0.13 + "s" }}
          />
        ))}
      </>
    );
  else if (Icon === Cloud)
    art = (
      <>
        <path d="M51 142C-5 141-5 70 42 65 54 1 144 1 154 73c49 7 47 69-6 69Z" />
        <path className="pd-pointer" d="M86 157v-50H60l40-48 40 48h-26v50Z" fill={orange} />
      </>
    );
  else if (Icon === Gamepad2)
    art = (
      <>
        <path d="M23 66Q31 23 82 44h36q51-21 59 22l13 69q-9 42-52-10H62q-44 52-52 10Z" fill={pale} />
        <path d="M54 64v38M35 83h38" strokeWidth="12" />
        <circle cx="142" cy="94" r="11" fill={orange} className="pd-boteyes" />
        <circle cx="161" cy="68" r="10" fill={blue} />
      </>
    );
  else if (Icon === Boxes)
    art = (
      <>
        {[
          [59, 9],
          [18, 83],
          [100, 83],
        ].map(([x, y], i) => (
          <g key={i} transform={"translate(" + x + " " + y + ")"}>
            <path d="M0 21L41 0l41 21v45L41 87 0 66Z" fill={[orange, blue, pale][i]} />
            <path d="M0 21l41 22 41-22M41 43v44" fill="none" />
          </g>
        ))}
      </>
    );
  else
    return (
      <div className="pd-icon">
        <Icon strokeWidth={1.6} />
      </div>
    );
  return (
    <svg
      className="pd-object"
      viewBox="0 0 200 180"
      fill="white"
      stroke={ink}
      strokeWidth="5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {art}
    </svg>
  );
}
