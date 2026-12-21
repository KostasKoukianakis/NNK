"use client";

import { useId } from "react";
import styles from "./reception-contact.module.css";

type Point = [number, number];

function wallPoint(u: number, v: number): Point {
  return [240 + 440 * u, 150 + 580 * v];
}

const outline = (points: Point[], closed = false) =>
  points.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ") + (closed ? "Z" : "");

function ReceptionBench() {
  const start = .52, end = .95;
  const back = (u: number, v: number) => wallPoint(u, v);
  const front = (u: number, v: number): Point => {
    const [x, y] = back(u, v);
    return [x + (x - 800) * .035, y + 26];
  };
  return (
    <g strokeOpacity=".32">
      <path d={outline([back(start, .86), back(end, .86), front(end, .86), front(start, .86)], true)} fill="var(--blue)" />
      {[.72, .775, .84].map(v => <path key={v} d={outline([back(start, v), back(end, v)])} />)}
      {[start, end].map(u => <path key={u} d={outline([back(u, .72), back(u, .86), front(u, .86)])} />)}
      {[.25, .5, .75, 1].map(t => {
        const slat = (u: number): Point => {
          const a = back(u, .86), b = front(u, .86);
          return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        };
        return <path key={t} d={outline([slat(start), slat(end)])} strokeOpacity=".28" />;
      })}
      {[start + .025, end - .025].map(u => (
        <path key={u} d={outline([back(u, .86), back(u, 1), front(u, 1), front(u, .86)])} />
      ))}
    </g>
  );
}

function ReceptionSideCorridor() {
  const clipId = `reception-passage-${useId().replace(/:/g, "")}`;
  const opening = "M12 90 204 190V752L12 872Z";
  const recede = ([x, y]: Point, depth: number): Point => [
    -680 + (x + 680) / (1 + depth),
    420 + (y - 420) / (1 + depth),
  ];
  const nearTop: Point = [12, 90], farTop: Point = [204, 190];
  const nearFloor: Point = [12, 872], farFloor: Point = [204, 752];
  const floorPoint = (across: number, depth: number) => recede([
    nearFloor[0] + (farFloor[0] - nearFloor[0]) * across,
    nearFloor[1] + (farFloor[1] - nearFloor[1]) * across,
  ], depth);
  const floor = outline([nearFloor, farFloor, recede(farFloor, 3), recede(nearFloor, 3)], true);
  return (
    <g>
      <defs>
        <clipPath id={clipId}><path d={opening} /></clipPath>
        <clipPath id={`${clipId}-floor`}><path d={floor} /></clipPath>
      </defs>
      <path d={opening} fill="#03429f" strokeOpacity=".28" />
      <g clipPath={`url(#${clipId})`}>
        <path d={outline([farTop, recede(farTop, 3), recede(farFloor, 3), farFloor], true)} fill="#b4edff" fillOpacity=".018" strokeOpacity=".18" />
        <path d={`${outline([nearTop, recede(nearTop, 3)])} ${outline([nearFloor, recede(nearFloor, 3)])} ${outline([[204, 739], recede([204, 739], 3)])}`} strokeOpacity=".14" />
        <g clipPath={`url(#${clipId}-floor)`} strokeOpacity=".09">
          {/* Both tile axes use the same perspective as the corridor walls. */}
          {[.2, .4, .6, .8].map(across => <path key={across} d={outline([floorPoint(across, 0), floorPoint(across, 3)])} />)}
          {Array.from({ length: 37 }, (_, i) => (i + 1) * .08).map(depth => <path key={depth} d={outline([floorPoint(0, depth), floorPoint(1, depth)])} />)}
        </g>
        <path d="M-20 180 112 147 134 161 -8 196Z" fill="#b4edff" fillOpacity=".035" strokeOpacity=".19" />
      </g>
    </g>
  );
}

function ReceptionElevator() {
  return (
    <g>
      <path d="M674 218H926V730H674Z" fill="var(--blue)" strokeOpacity=".32" />
      <path d="M686 230H914V730H686Z" fill="#b4edff" fillOpacity=".025" strokeOpacity=".22" />
      <path d="M800 230V730 M692 237H794V720H692Z M806 237H908V720H806Z" strokeOpacity=".12" />
      <path d="M676 730H924 M681 724H919" strokeOpacity=".3" />
      <rect x="766" y="177" width="68" height="26" rx="2" strokeOpacity=".3" />
      <path d="M778 194 784 185 790 194 M811 185H819V190H811V195H819" strokeOpacity=".48" />
      <rect x="937" y="425" width="18" height="48" rx="3" strokeOpacity=".28" />
      <circle cx="946" cy="439" r="3" strokeOpacity=".42" />
      <circle cx="946" cy="459" r="3" strokeOpacity=".28" />
    </g>
  );
}

export function ReceptionArchitecture() {
  const floorId = `reception-floor-${useId().replace(/:/g, "")}`;
  const floor = "M0 880 240 730H1440L1600 880V1000H0Z";
  return (
    <svg className={styles.architecture} viewBox="0 0 1600 1000" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <defs><clipPath id={floorId}><path d={floor} /></clipPath></defs>
      <g stroke="#b4edff" strokeWidth=".8" strokeLinejoin="round">
        <path d="M0 30 240 150H1440L1600 30V880L1440 730H240L0 880Z" fill="#0746a3" strokeOpacity=".2" />
        <path d="M240 150H1440V730H240Z" fill="#b4edff" fillOpacity=".025" strokeOpacity=".22" />
        <path d="M0 30 240 150V730L0 880Z M1440 150 1600 30V880L1440 730Z" fill="#b4edff" fillOpacity=".012" strokeOpacity=".2" />
        <ReceptionSideCorridor />
        <path d={floor} fill="#b4edff" fillOpacity=".012" strokeOpacity=".15" />
        <g clipPath={`url(#${floorId})`} strokeOpacity=".11">
          {Array.from({ length: 31 }, (_, i) => <path key={`depth-${i}`} d={`M800 420L${-1800 + i * 180} 1100`} />)}
          {[610, 627, 650, 680, 718, 766, 827, 903, 1000].map(y => <path key={y} d={`M0 ${y}H1600`} />)}
        </g>
        <path d="M240 716H674 M926 716H1440L1600 864" strokeOpacity=".18" />
        <ReceptionElevator />
        <path d="M450 110H650L670 126H430Z M950 110H1150L1170 126H930Z" fill="#b4edff" fillOpacity=".035" strokeOpacity=".22" />
        <ReceptionBench />
      </g>
    </svg>
  );
}

export function ReceptionGlass() {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={styles.glass} viewBox="0 0 1600 1000" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-glass`} x1="180" y1="160" x2="1400" y2="740" gradientUnits="userSpaceOnUse">
          <stop stopColor="#b4edff" stopOpacity=".055" /><stop offset=".55" stopColor="#b4edff" stopOpacity=".01" /><stop offset="1" stopColor="#b4edff" stopOpacity=".045" />
        </linearGradient>
      </defs>
      <g stroke="#b4edff" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M-24 163H1488V790H944V644Q944 624 924 624H804Q784 624 784 644V790H-24Z" fill={`url(#${id}-glass)`} strokeOpacity=".46" />
        <path d="M-24 163 -10 148H1502V775L1488 790 M1488 163 1502 148" strokeOpacity=".3" />
        <path d="M1488 163 1502 148V775L1488 790Z" fill="#b4edff" fillOpacity=".035" strokeOpacity=".4" />
        <path d="M-24 163H1488V177H-24Z M-24 773H784V790H-24Z M944 773H1488V790H944Z" fill="#b4edff" fillOpacity=".04" strokeOpacity=".35" />
        <path d="M514 177V773 M526 177V773 M1192 177V773 M1204 177V773" strokeOpacity=".22" />
        <path d="M774 790V644Q774 614 804 614H924Q954 614 954 644V790" strokeOpacity=".2" />
        <path d="M795 795H933L946 808H782Z" fill="#b4edff" fillOpacity=".045" strokeOpacity=".4" />
        <circle cx="864" cy="533" r="31" strokeOpacity=".35" /><circle cx="864" cy="533" r="24" strokeOpacity=".18" />
        {[-12, 0, 12].map(x => [-12, 0, 12].map(y => <circle key={`${x}-${y}`} cx={864 + x} cy={533 + y} r="1.4" fill="#b4edff" fillOpacity=".4" stroke="none" />))}
        <path d="M132 214 318 399 M132 253 276 397 M1270 270 1458 456 M1350 260 1458 368" strokeOpacity=".075" />
        <path d="M-24 181H1488" strokeOpacity=".1" />
      </g>
    </svg>
  );
}

export function ReceptionCounter() {
  return (
    <svg className={styles.counter} viewBox="0 0 1600 300" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <g stroke="#b4edff" strokeWidth="1.2" strokeLinejoin="round">
        {/* Close the counter inside the illustration so its bevel survives the camera turn. */}
        <path d="M-40 0H1490L1570 100 1520 130H-60Z" fill="#1c53a9" strokeOpacity=".6" />
        <path d="M-40 0H1490L1504 18H-43Z" fill="#b4edff" fillOpacity=".025" strokeOpacity=".3" />
        <path d="M1520 147 1570 117V270L1520 300Z" fill="#0b3c8a" strokeOpacity=".45" />
        <path d="M-60 130H1520L1570 100V117L1520 147H-60Z" fill="#235bb0" strokeOpacity=".45" />
        <path d="M-60 147H1520V300H-60Z" fill="#10469e" strokeOpacity=".4" />
        <path d="M-60 287H1520L1570 257" strokeOpacity=".15" />
        <path d="M202 72H575L606 109H176Z M222 81H562 M213 90H571 M204 99H579" fill="#1248a2" strokeOpacity=".3" />
        <path d="M959 72H1243L1271 109H937Z M975 81H1233 M967 90H1242 M958 99H1251" fill="#1248a2" strokeOpacity=".25" />
        <path d="M647 68Q672 63 679 78L687 100Q686 111 670 111Q652 111 650 100Z M667 67V80" fill="#1248a2" strokeOpacity=".3" />
        <path d="M1330 58H1432L1456 96H1352Z M1338 62H1427 M1344 71H1433 M1350 80H1439" fill="#1248a2" strokeOpacity=".18" />
      </g>
    </svg>
  );
}
