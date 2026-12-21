import styles from "./nursing.module.css";

export function NursingSectorArt({ sector }: { sector: number }) {
  return <svg viewBox="64 0 200 180" fill="none" aria-hidden="true" className={styles.sectorArt}>
    {sector === 0 ? <>
      <path d="M122 14h66M155 14v21l42 17v16M146 14v26l42 18v10" pathLength="1" />
      <circle cx="192" cy="72" r="7" pathLength="1" />
      <path d="M192 79v10M84 106C84 82 119 69 160 69s76 13 76 37v10c0 25-34 42-76 42s-76-17-76-42v-10Z" pathLength="1" />
      <ellipse cx="160" cy="107" rx="76" ry="38" pathLength="1" />
      <ellipse cx="122" cy="103" rx="15" ry="10" pathLength="1" />
      <ellipse cx="160" cy="91" rx="15" ry="10" pathLength="1" />
      <ellipse cx="198" cy="103" rx="15" ry="10" pathLength="1" />
      <ellipse cx="138" cy="123" rx="15" ry="10" pathLength="1" />
      <ellipse cx="182" cy="123" rx="15" ry="10" pathLength="1" />
      <path d="M160 113v22m-5 0v10c0 7 10 7 10 0v-10" pathLength="1" className={styles.artAccent} />
    </> : sector === 1 ? <>
      <path d="M117 27c-9 6-14 17-14 31v8c0 24 20 43 44 43s44-19 44-43v-8c0-14-5-25-14-31" pathLength="1" />
      <path d="M123 31c-7 5-11 14-11 27v8c0 20 15 34 35 34s35-14 35-34v-8c0-13-4-22-11-27" pathLength="1" />
      <path d="M143 108v22c0 43 84 43 84 0v-10M151 108v22c0 32 68 32 68 0v-10" pathLength="1" />
      <path d="m116 26 8 7m52-7-8 7" pathLength="1" className={styles.artAccent} />
      <circle cx="223" cy="100" r="22" pathLength="1" />
      <circle cx="223" cy="100" r="15" pathLength="1" />
      <path d="M208 100c0-8 7-15 15-15" pathLength="1" className={styles.artAccent} />
    </> : <>
      <rect x="77" y="28" width="168" height="111" rx="9" pathLength="1" />
      <rect x="85" y="36" width="152" height="84" rx="3" pathLength="1" />
      <path d="M145 139v20m30-20v20m-43 0h56l10 9h-76l10-9Z" pathLength="1" />
      <path d="M98 88h25l9-13 12 30 16-48 12 31h50" pathLength="1" className={styles.artAccent} />
      <circle cx="226" cy="129" r="2" pathLength="1" />
      <path d="M94 129h20m6 0h7" pathLength="1" />
    </>}
  </svg>;
}
