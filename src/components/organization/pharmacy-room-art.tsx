"use client";

import { useId } from "react";
import styles from "./pharmacy-room.module.css";

type Point = [number, number];
const VANISHING_POINT: Point = [800, 370];
const outline = (points: Point[]) => points.map(([x, y], index) => `${index ? "L" : "M"}${x} ${y}`).join(" ") + "Z";

function recede([x, y]: Point, depth: number): Point {
  const scale = 1500 / (1500 + depth);
  return [VANISHING_POINT[0] + (x - VANISHING_POINT[0]) * scale, VANISHING_POINT[1] + (y - VANISHING_POINT[1]) * scale];
}

function BoxHousing({ x, y, width, height, depth, fill = "#06439c" }: { x: number; y: number; width: number; height: number; depth: number; fill?: string }) {
  const front: Point[] = [[x, y], [x + width, y], [x + width, y + height], [x, y + height]];
  const back = front.map(point => recede(point, depth));
  // Every depth edge shares the room's camera; faces above eye level have no visible top.
  return <g>
    {VANISHING_POINT[0] < x && <path d={outline([front[0], back[0], back[3], front[3]])} fill="#03388e" strokeOpacity=".45" />}
    {VANISHING_POINT[0] > x + width && <path d={outline([front[1], back[1], back[2], front[2]])} fill="#03388e" strokeOpacity=".45" />}
    {VANISHING_POINT[1] < y && <path d={outline([front[0], back[0], back[1], front[1]])} fill="#2158a7" strokeOpacity=".4" />}
    {VANISHING_POINT[1] > y + height && <path d={outline([front[3], back[3], back[2], front[2]])} fill="#0c4096" strokeOpacity=".3" />}
    <path d={outline(front)} fill={fill} strokeOpacity=".6" />
  </g>;
}

function MedicineBox({ x, y, width = 34, height = 42, variant = 0 }: { x: number; y: number; width?: number; height?: number; variant?: number }) {
  return <g>
    <BoxHousing x={x} y={y} width={width} height={height} depth={20} fill="#1256ae" />
    <path d={`M${x + 4} ${y + 10}h${width - 8}m-${width - 8} 5h${width * .52}m-${width * .52} 5h${width * .4}`} strokeOpacity=".33" />
    <path d={`M${x + 1} ${y + height - 9}h${width - 2}`} strokeWidth={variant === 1 ? 7 : 3} strokeOpacity={variant === 2 ? .08 : .22} />
  </g>;
}

function Vial({ x, y, height = 36 }: { x: number; y: number; height?: number }) {
  return <g strokeOpacity=".45">
    <path d={`M${x + 3} ${y + 5}v5q-5 3 -5 8v${height - 21}q0 4 4 4h17q4 0 4 -4v-${height - 21}q0 -5 -5 -8v-5`} fill="#b4edff" fillOpacity=".05" />
    <rect x={x + 1} y={y} width="19" height="7" rx="1" fill="#185bae" />
    <path d={`M${x - 1} ${y + 20}h23v10h-23Z`} fill="#b4edff" fillOpacity=".07" strokeOpacity=".2" />
  </g>;
}

function StorageCabinet() {
  return <g>
    <BoxHousing x={230} y={268} width={357} height={468} depth={160} />
    <path d="M230 268H587V736H230Z" fill="#b4edff" fillOpacity=".025" strokeOpacity=".65" />
    {[350, 438, 526, 614].map((y, row) => <g key={y}>
      <path d={outline([[242, y], [575, y], recede([575, y], 45), recede([242, y], 45)])} fill="#b4edff" fillOpacity=".06" strokeOpacity=".45" />
      {[0, 1, 2, 3, 4, 5, 6].map(column => <MedicineBox key={column} x={252 + column * 45} y={y - 56 + (column % 3) * 4} width={column % 2 ? 29 : 35} height={44 - (column % 3) * 4} variant={(column + row) % 3} />)}
    </g>)}
    <path d="M242 280H575V645H242Z M408 280V645 M242 653H575V721H242Z" strokeOpacity=".38" />
    <path d="M397 439V487M420 439V487M369 680H448" strokeOpacity=".7" strokeWidth="2" />
    <path d="M258 297 365 405M262 327 333 398M434 309 555 430" strokeOpacity=".06" />
    <path d="M244 736V751H263V736M554 736V751H573V736" strokeOpacity=".4" />
  </g>;
}

function PharmacyFridge() {
  return <g>
    <BoxHousing x={1195} y={265} width={195} height={476} depth={120} />
    <path d="M1195 265H1390V741H1195Z" fill="#b4edff" fillOpacity=".035" strokeOpacity=".7" />
    <rect x="1213" y="281" width="158" height="34" rx="2" strokeOpacity=".4" />
    <path d="M1227 299h23m-16 -7v14m36 -8h11m7 0h11" strokeOpacity=".5" />
    <circle cx="1355" cy="298" r="3" fill="#b4edff" fillOpacity=".6" stroke="none" />
    <rect x="1210" y="331" width="165" height="318" rx="2" fill="#b4edff" fillOpacity=".018" strokeOpacity=".45" />
    {[409, 481, 553, 625].map((y, row) => <g key={y}>
      <path d={`M1218 ${y}H1366m-148 -5h148`} strokeOpacity=".28" />
      {[0, 1, 2, 3, 4].map(column => <Vial key={column} x={1230 + column * 28} y={y - 48} height={row % 2 ? 37 : 40} />)}
    </g>)}
    <path d="M1380 407V526" strokeWidth="3" strokeOpacity=".7" />
    {[671, 681, 691, 701, 711].map(y => <path key={y} d={`M1220 ${y}h146`} strokeOpacity=".2" />)}
    <path d="M1214 741V752H1231V741M1359 741V752H1376V741" strokeOpacity=".4" />
  </g>;
}

function BackWorkbench() {
  return <g>
    <BoxHousing x={651} y={298} width={469} height={172} depth={45} fill="#08449a" />
    {[714, 782, 850, 918, 986, 1054].map(x => <path key={x} d={`M${x} 298V470`} strokeOpacity=".2" />)}
    {[382, 463].map((y, row) => <g key={y}>
      <path d={`M658 ${y}h454`} strokeOpacity=".45" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(column => <MedicineBox key={column} x={666 + column * 49} y={y - 47} width={column % 3 === 0 ? 37 : 27} height={36 + (column % 2) * 6} variant={(column + row) % 3} />)}
    </g>)}
    <BoxHousing x={628} y={589} width={513} height={135} depth={150} fill="#084398" />
    {[640, 805, 970].map(x => <g key={x}>
      <path d={`M${x} 602h157v108H${x}Z`} strokeOpacity=".26" />
      <path d={`M${x + 58} 618h40`} strokeOpacity=".5" />
    </g>)}
    <path d="M1024 557v-29q0 -15 15 -15h11v10m-20 34v-13m-47 19 8 -14h85l13 14" strokeOpacity=".45" />
    <path d="M675 541h22v22h-22Zm3 -17h16v17h-16Z" fill="#b4edff" fillOpacity=".04" strokeOpacity=".5" />
    <path d="M709 549h80l9 12h-98Z" fill="#b4edff" fillOpacity=".04" strokeOpacity=".3" />
  </g>;
}

function PharmacyTrolley() {
  // The long drawer face follows the left wall; its short end faces the camera.
  const point = (across: number, down: number, front = true): Point => {
    const scale = 1.34 + (1.04 - 1.34) * across;
    return [800 + ((front ? 350 : 225) - 800) * scale, 370 + (600 + down * 130 - 370) * scale];
  };
  const panel = (from: number, to: number, top: number, bottom: number) => outline([
    point(from, top), point(to, top), point(to, bottom), point(from, bottom),
  ]);
  const wheels = [point(0, 1), point(1, 1), point(0, 1, false)];
  return <g>
    <path d={outline([point(0, 0, false), point(1, 0, false), point(1, 0), point(0, 0)])} fill="#1b56aa" strokeOpacity=".55" />
    <path d={outline([point(0, 0, false), point(0, 0), point(0, 1), point(0, 1, false)])} fill="#0a4195" strokeOpacity=".5" />
    <path d={panel(0, 1, 0, 1)} fill="#06439b" strokeOpacity=".6" />
    {[0, 1, 2].map(row => <g key={row}>
      <path d={panel(.05, .95, .08 + row * .3, .33 + row * .3)} strokeOpacity=".4" />
      <path d={outline([point(.38, .16 + row * .3), point(.64, .16 + row * .3)])} strokeWidth="2" strokeOpacity=".6" />
    </g>)}
    {wheels.map(([x, y], index) => <g key={index} strokeOpacity=".55">
      <path d={`M${x} ${y}v13`} />
      <ellipse cx={x} cy={y + 21} rx="9" ry="11" fill="#06439b" />
    </g>)}
    {[0, 1, 2].map(index => {
      const [x, y] = point(.25 + index * .22, -.02, false);
      return <Vial key={index} x={x + 30} y={y - 36} height={35} />;
    })}
  </g>;
}

export function PharmacyRoomArt() {
  const id = useId().replace(/:/g, "");
  return <svg className={styles.architecture} viewBox="0 0 1600 1000" preserveAspectRatio="none" fill="none" aria-hidden="true">
    <defs>
      <clipPath id={`${id}-floor`}><path d="M0 1000V871L225 730H1440L1600 820V1000Z" /></clipPath>
      <radialGradient id={`${id}-light`}><stop stopColor="#b4edff" stopOpacity=".045" /><stop offset="1" stopColor="#b4edff" stopOpacity="0" /></radialGradient>
    </defs>
    <g stroke="#b4edff" strokeWidth="1" strokeLinejoin="round">
      <path d="M0 -6 225 100H1440L1600 33V820L1440 730H225L0 871Z" fill="#0746a3" strokeOpacity=".23" />
      <path d="M225 100H1440V730H225Z" fill={`url(#${id}-light)`} strokeOpacity=".24" />
      <path d="M0 -6 225 100V730L0 871M1440 100V730L1600 820" strokeOpacity=".22" />
      <path d="M225 715H1440L1600 801M225 730 0 871" strokeOpacity=".23" />
      <g clipPath={`url(#${id}-floor)`} strokeOpacity=".105">
        {Array.from({ length: 25 }, (_, i) => <path key={i} d={`M800 370L${-1700 + i * 210} 1100`} />)}
        {[740, 758, 786, 825, 877, 944, 1029].map(y => <path key={y} d={`M0 ${y}H1600`} />)}
      </g>
      <path d="M340 56H650L673 72H319Z M984 56H1294L1317 72H963Z" fill="#b4edff" fillOpacity=".04" strokeOpacity=".4" />
      <path d="M340 56H650M984 56H1294" strokeWidth="2" strokeOpacity=".35" />
      <path d="M68 211 176 253V659L68 725Z" fill="#b4edff" fillOpacity=".02" strokeOpacity=".25" />
      <path d="M77 236 166 269V647L77 701Z M120 252V675M77 464 166 458" strokeOpacity=".17" />
      <StorageCabinet />
      <BackWorkbench />
      <PharmacyFridge />
      <PharmacyTrolley />
      <path d="M1300 157v-23h24v23h23v24h-23v23h-24v-23h-23v-24Z" fill="#b4edff" fillOpacity=".07" strokeOpacity=".5" />
    </g>
  </svg>;
}

export function PharmacyCounter() {
  return <svg className={styles.counter} viewBox="0 0 1600 300" preserveAspectRatio="none" fill="none" aria-hidden="true">
    <g stroke="#b4edff" strokeWidth="1.1" strokeLinejoin="round">
      <path d="M482 8H1457L1609 109H360Z" fill="#1b54a8" strokeOpacity=".65" />
      <path d="M360 109H1609V124H360Z" fill="#2b64b3" strokeOpacity=".45" />
      <path d="M360 124H1609V300H360Z" fill="#0b4296" strokeOpacity=".5" />
      <path d="M379 142H817V285H379Z M834 142H1272V285H834Z M1289 142H1589V285H1289Z" strokeOpacity=".2" />
      <path d="M563 158h70m366 0h70m328 0h70" strokeOpacity=".45" />
      <path d="M618 58H913L938 91H594Z M635 67H904M627 76H913M619 85H922" strokeOpacity=".3" />
      <path d="M959 58q21 -8 28 8l7 18q1 12 -17 12t-20 -13Z M975 57v11" fill="#14499d" strokeOpacity=".45" />
      <path d="M1117 33H1284L1320 76H1147Z M1139 43H1273M1148 53H1282M1157 63H1291" fill="#b4edff" fillOpacity=".04" strokeOpacity=".35" />
      <path d="M1363 39h33l15 26h-34Z M1367 44h25m-22 4h25m-22 4h25" strokeOpacity=".35" />
    </g>
  </svg>;
}
