"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import { Component, useSyncExternalStore, type ReactNode } from "react";
import styles from "./dashboard.module.css";

const DashboardShader = dynamic(() => import("./shader"), { ssr: false });
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

class ShaderFallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export function DashboardBackdrop() {
  const reducedMotion = useReducedMotion();
  const hydrated = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  return <div className={styles.backdrop} aria-hidden="true">
    {hydrated && reducedMotion === false && <ShaderFallback><DashboardShader /></ShaderFallback>}
    <div className={styles.backdropLight} />
  </div>;
}
