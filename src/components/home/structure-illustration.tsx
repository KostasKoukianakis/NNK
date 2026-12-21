"use client";

import { useId, useRef } from "react";
import { useInView } from "framer-motion";

export type StructureVisualKind = "outpatient" | "surgery" | "map" | "eligibility" | "pharmacy" | "education" | "complaints" | "survey" | "rights" | "dental" | "hyperbaric" | "emergency";

const ink = "#1555a8";
const ice = "#83d9f3";

function Artwork({ kind, paper }: { kind: StructureVisualKind; paper: string }) {
  switch (kind) {
    case "outpatient":
      return <>
        <g transform="rotate(-8 146 164)">
          <rect x="66" y="77" width="171" height="175" rx="20" fill="#063b95" stroke="none" />
          <rect x="60" y="65" width="171" height="175" rx="20" fill={paper} />
          <path d="M61 112h169" stroke={ink} strokeOpacity=".2" />
          <path d="M101 52v28m90-28v28" stroke={ice} strokeWidth="11" />
          {[0, 1, 2].map(row => [0, 1, 2].map(col => <rect key={`${row}-${col}`} x={86 + col * 44} y={135 + row * 30} width="17" height="12" rx="4" fill={ice} stroke="none" />))}
        </g>
        <g className="service-art-float">
          <circle cx="226" cy="218" r="42" fill={ice} stroke="#d8f5ff" />
          <path className="service-art-check" d="m208 218 12 12 24-27" stroke={ink} strokeWidth="7" />
        </g>
      </>;
    case "surgery":
      return <>
        <path d="M224 64v76h-34" stroke={ice} strokeWidth="9" />
        <g className="service-art-lamp">
          <path d="M126 97c0-28 72-28 72 0l-9 19h-54z" fill={paper} />
          <ellipse cx="162" cy="116" rx="27" ry="9" fill={ice} />
          <path className="service-art-beam" d="m143 129-27 55h95l-31-55" fill={ice} fillOpacity=".15" stroke="none" />
        </g>
        <rect x="61" y="188" width="194" height="23" rx="11" fill={paper} />
        <path d="M139 211v43m37-43v43m-63 0h90" stroke={ice} strokeWidth="9" />
        <path d="M79 184v-18h43l17 18" fill={ice} stroke="none" />
        <path d="M154 178h72" stroke={ice} strokeWidth="9" />
        <circle cx="119" cy="263" r="7" fill={paper} /><circle cx="198" cy="263" r="7" fill={paper} />
      </>;
    case "map":
      return <>
        <path d="m49 142 73-26 78 26 72-26v126l-72 25-78-25-73 25z" fill={paper} />
        <path d="M122 116v126m78-100v125" stroke={ink} strokeOpacity=".25" />
        <path d="m66 208 47-35 56 39 69-48m-88 93 13-40 77 23" stroke={ice} strokeWidth="8" />
        <g className="service-art-pin">
          <path d="M209 95c0 32-47 70-47 70s-47-38-47-70a47 47 0 0 1 94 0Z" fill={ice} />
          <circle cx="162" cy="94" r="24" fill={paper} stroke="none" />
          <path d="M162 81v26m-13-13h26" stroke={ink} strokeWidth="6" />
        </g>
      </>;
    case "eligibility":
      return <>
        <g transform="rotate(-8 158 169)">
          <rect x="53" y="91" width="216" height="151" rx="22" fill="#063b95" stroke="none" />
          <rect x="48" y="80" width="216" height="151" rx="22" fill={paper} />
          <rect x="122" y="67" width="69" height="26" rx="10" fill={ice} />
          <circle cx="105" cy="139" r="23" fill={ice} stroke="none" />
          <path d="M70 195v-8c0-33 70-33 70 0v8" fill={ice} stroke="none" />
          <path d="M166 134h65m-65 23h43m-43 24h28" stroke={ink} strokeOpacity=".4" strokeWidth="6" />
        </g>
        <g className="service-art-float">
          <path d="m232 187 35 12v25c0 21-35 41-35 41s-35-20-35-41v-25z" fill={ice} />
          <path d="m217 224 11 11 21-25" stroke={ink} strokeWidth="6" />
        </g>
      </>;
    case "pharmacy":
      return <>
        <g transform="rotate(-9 126 168)">
          <rect x="78" y="82" width="96" height="32" rx="9" fill={ice} />
          <rect x="69" y="110" width="114" height="144" rx="23" fill={paper} />
          <path d="M70 150h112v67H70" fill={ice} fillOpacity=".5" stroke="none" />
          <path d="M126 164v37m-18-19h37" stroke={ink} strokeWidth="9" />
        </g>
        <g className="service-art-float" transform="rotate(32 232 176)">
          <rect x="212" y="116" width="43" height="104" rx="21.5" fill={paper} />
          <path d="M212 168v-30a21.5 21.5 0 0 1 43 0v30z" fill={ice} stroke="none" />
          <path d="M213 168h41" stroke={ink} strokeOpacity=".25" />
        </g>
        <ellipse cx="224" cy="254" rx="24" ry="12" fill={ice} />
        <path d="m207 249 33 10" stroke={ink} strokeOpacity=".3" />
      </>;
    case "education":
      return <>
        <path d="M160 147c-26-19-62-25-105-13v110c45-10 77-4 105 13 28-17 60-23 105-13V134c-43-12-79-6-105 13Z" fill={paper} />
        <path d="M160 151v106m-82-92c21-3 40 0 59 8m-59 17c21-3 40 0 59 8m46-25c19-8 38-11 59-8m-59 33c19-8 38-11 59-8" stroke={ink} strokeOpacity=".35" strokeWidth="4" />
        <g className="service-art-float">
          <path d="m85 91 75-37 75 37-75 38z" fill={ice} />
          <path d="M118 111v25c24 15 60 15 84 0v-25" fill={paper} />
          <path d="m160 92 75 1v49" stroke={ice} strokeWidth="5" />
          <path d="m235 139-6 20h12z" fill={ice} stroke="none" />
        </g>
      </>;
    case "complaints":
      return <>
        <path d="M111 121h132c16 0 25 10 25 25v62c0 15-9 25-25 25h-16l-32 27v-27h-84c-16 0-25-10-25-25v-62c0-15 9-25 25-25Z" fill={ice} />
        <g className="service-art-float">
          <path d="M70 66h132c16 0 25 10 25 25v67c0 15-9 25-25 25h-73l-35 28v-28H70c-16 0-25-10-25-25V91c0-15 9-25 25-25Z" fill={paper} />
          {[100, 136, 172].map((x, i) => <circle key={x} className="service-art-dot" style={{ animationDelay: `${i * 180}ms` }} cx={x} cy="126" r="8" fill={ink} stroke="none" />)}
        </g>
        <path d="M174 205h58" stroke={ink} strokeOpacity=".3" strokeWidth="6" />
      </>;
    case "survey":
      return <>
        <g transform="rotate(-7 146 163)">
          <rect x="68" y="65" width="165" height="199" rx="17" fill={paper} />
          <rect x="113" y="53" width="75" height="30" rx="10" fill={ice} />
          {[114, 155, 196].map(y => <g key={y}><rect x="90" y={y} width="21" height="21" rx="5" fill={ice} stroke="none" /><path d={`M128 ${y + 10}h72`} stroke={ink} strokeOpacity=".3" strokeWidth="6" /></g>)}
          <path className="service-art-check" d="m94 164 5 5 10-13" stroke={ink} strokeWidth="3" />
        </g>
        <g className="service-art-float">
          <circle cx="231" cy="226" r="40" fill={ice} />
          <path d="M212 232c9 14 29 14 38 0" stroke={ink} strokeWidth="4" />
          <circle cx="218" cy="216" r="3" fill={ink} stroke="none" /><circle cx="244" cy="216" r="3" fill={ink} stroke="none" />
        </g>
      </>;
    case "rights":
      return <>
        <path d="M160 55c-28 17-56 25-83 28v70c0 58 83 99 83 99s83-41 83-99V83c-27-3-55-11-83-28Z" fill={paper} />
        <path d="M160 76c-20 12-41 19-62 23v53c0 40 62 75 62 75s62-35 62-75V99c-21-4-42-11-62-23Z" fill={ice} stroke="none" />
        <path className="service-art-check" d="m131 146 20 20 41-45" stroke={ink} strokeWidth="10" />
        <path d="M56 186v38c0 17 16 30 34 35l45 14m129-87v38c0 17-16 30-34 35l-45 14" stroke={ice} strokeWidth="13" />
      </>;
    case "dental":
      return <>
        <path d="M160 85c-33-21-77-22-86 15-8 34 8 60 15 87 8 29 7 71 28 71 16 0 14-59 43-59s27 59 43 59c21 0 20-42 28-71 7-27 23-53 15-87-9-37-53-36-86-15Z" fill={paper} />
        <path d="M160 85c17 9 32 13 46 9M94 113c-2 18 3 28 7 38" stroke={ice} strokeWidth="8" />
        <g className="service-art-spark" fill={ice} stroke="none">
          <path d="m235 52 7 20 20 7-20 7-7 20-7-20-20-7 20-7z" />
          <path d="m68 177 4 12 12 4-12 4-4 12-4-12-12-4 12-4z" />
        </g>
      </>;
    case "emergency":
      return <>
        <rect x="45" y="118" width="137" height="113" rx="18" fill={paper} />
        <path d="M182 148h41l46 48v35h-87z" fill={ice} />
        <path d="M198 161h20l27 30h-47z" fill={ink} stroke="none" />
        <path d="M109 145v49m-24-25h49" stroke={ink} strokeWidth="13" />
        <g className="service-art-beacon">
          <rect x="91" y="101" width="42" height="17" rx="7" fill={ice} />
          <path d="M112 76v10m-35 4 8 7m53 0 8-7" stroke={ice} strokeWidth="5" />
        </g>
        <path d="M49 231h220" stroke={ink} strokeWidth="7" />
        {[91, 229].map(x => <g key={x}><circle cx={x} cy="234" r="25" fill={ink} /><circle cx={x} cy="234" r="11" fill={paper} stroke="none" /></g>)}
        <path className="service-art-trace" d="M47 78h28l9-17 12 31 13-26 10 12h35" stroke={ice} strokeWidth="3" />
      </>;
    case "hyperbaric":
      return <>
        <path d="M91 236v21m138-21v21" stroke={ice} strokeWidth="12" />
        <rect x="43" y="102" width="232" height="133" rx="61" fill={paper} />
        <path d="M222 104v129" stroke={ink} strokeOpacity=".25" strokeWidth="5" />
        {[100, 170].map(x => <g key={x}><circle cx={x} cy="166" r="27" fill={ice} /><circle cx={x} cy="166" r="18" fill={ink} stroke="none" /><path d={`m${x - 8} 162 9-8`} stroke="#e9faff" strokeOpacity=".7" strokeWidth="4" /></g>)}
        <path d="M247 151v35m-8-18h17" stroke={ink} strokeWidth="5" />
        <circle cx="199" cy="78" r="23" fill={ice} />
        <path className="service-art-gauge" d="m199 78 10-9" stroke={ink} strokeWidth="4" />
        <path d="M199 101v1m-43-20h20" stroke={ice} strokeWidth="5" />
      </>;
  }
}

export function StructureIllustration({ kind }: { kind: StructureVisualKind }) {
  const ref = useRef<SVGSVGElement>(null);
  const visible = useInView(ref, { amount: 0.15 });
  const id = useId();

  return (
    <svg ref={ref} viewBox="0 0 320 320" className="service-illustration size-full" data-active={visible} aria-hidden="true" focusable="false" fill="none" stroke="#d8f2ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id={id} x1="70" y1="65" x2="240" y2="270" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" /><stop offset="1" stopColor="#bce6fa" />
        </linearGradient>
      </defs>
      <circle cx="160" cy="161" r="116" fill="#fff" fillOpacity=".035" stroke="none" />
      <ellipse cx="160" cy="277" rx="96" ry="10" fill="#002b78" fillOpacity=".2" stroke="none" />
      <Artwork kind={kind} paper={`url(#${id})`} />
    </svg>
  );
}
