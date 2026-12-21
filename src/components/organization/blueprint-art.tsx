export function BlueprintArt({ kind = "network" }: { kind?: "network" | "hyperbaric" }) {
  return (
    <svg viewBox="0 0 640 420" fill="none" aria-hidden="true" className="organization-blueprint-art">
      <g stroke="currentColor" strokeWidth="1" opacity=".2">
        {Array.from({ length: 13 }, (_, i) => <path key={`v${i}`} d={`M${i * 50 + 20} 20v380`} />)}
        {Array.from({ length: 8 }, (_, i) => <path key={`h${i}`} d={`M20 ${i * 50 + 35}h600`} />)}
        <path d="M20 20h600v380H20zM8 210h624M320 8v404" />
      </g>
      {kind === "hyperbaric" ? (
        <g stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M154 127 403 85c67-11 128 28 132 94 5 69-29 112-83 123l-262 43" fill="currentColor" fillOpacity=".025" />
          <ellipse cx="172" cy="236" rx="88" ry="110" transform="rotate(-9 172 236)" />
          <ellipse cx="174" cy="236" rx="73" ry="94" transform="rotate(-9 174 236)" />
          <ellipse cx="176" cy="236" rx="53" ry="70" transform="rotate(-9 176 236)" />
          <path d="m160 143 249-43m-176 59 251-43m-228 86 267-44m-270 137 265-45m-300 79 258-43" opacity=".35" />
          <path d="m271 111 9 200m63-213 9 200m65-213 10 202" opacity=".45" />
          <path d="m254 332 5 26 44-7-4-27m137-22 4 27 45-7-4-28M278 110l-2-32 48-8 2 32m9-33-1-16 19-3 2 16" />
          <ellipse cx="334" cy="178" rx="20" ry="28" transform="rotate(-9 334 178)" />
          <ellipse cx="416" cy="163" rx="20" ry="28" transform="rotate(-9 416 163)" />
          <path d="m291 239 164-27 3 32-165 27zM313 233l2 32m31-37 2 32m31-37 2 32m31-37 2 32M104 231l-22 4-1 30 23-4" />
          <g opacity=".5" strokeDasharray="4 6"><path d="M84 366 535 291M65 137v222m492-275v213M80 114 532 40" /></g>
          <path d="M80 106v16m452-90v16M57 137h16m-16 222h16M549 84h16m-16 213h16" />
        </g>
      ) : (
        <g stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
          <path d="m89 254 237-135 229 108-237 139z" fill="currentColor" fillOpacity=".025" />
          <path d="m89 254 1-88 236-134 229 108v87M326 32v87M90 166l228 111 237-137M318 277v89" opacity=".5" />
          <path d="m123 242 203-115 196 93-204 118zM186 205l194 94m-129-131 194 94m-73-112L170 266m267-85L235 297" />
          <path d="M186 205v-63l64-37v64m-64-27 64 27m-64-27 63 31M380 298v-64l65-38v66m-65-28 65 28M251 168v-65l65-37v65m0-65 64 30v66" />
          <path d="m291 258 34-19 34 16-34 20zM325 239v-64m-22 11 22-12 22 11-22 13zM325 198v25" />
          <g opacity=".45" strokeDasharray="4 6"><path d="M69 275 318 395l256-150M69 275v-113m249 233v-29m256-121V137" /></g>
          <circle cx="325" cy="175" r="37" opacity=".3" />
          <path d="M325 155v40m-20-20h40" strokeWidth="2" />
        </g>
      )}
      <g fill="currentColor" opacity=".6"><circle cx="20" cy="20" r="2" /><circle cx="620" cy="400" r="2" /><circle cx="20" cy="400" r="2" /><circle cx="620" cy="20" r="2" /></g>
    </svg>
  );
}
