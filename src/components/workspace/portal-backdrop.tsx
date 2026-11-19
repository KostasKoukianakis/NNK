"use client";

import dynamic from "next/dynamic";
import { useReducedMotion } from "framer-motion";
import { Component, useSyncExternalStore, type ReactNode } from "react";

const PortalShader = dynamic(() => import("./portal-shader"), { ssr: false });
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

class ShaderFallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

export function PortalBackdrop() {
  const reducedMotion = useReducedMotion();
  // Keep the server and first client tree identical before checking browser motion preferences.
  const hydrated = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  return (
    <div className="portal-backdrop" aria-hidden="true">
      {hydrated && reducedMotion === false && (
        <ShaderFallback><PortalShader /></ShaderFallback>
      )}
      <div className="portal-backdrop-light" />
    </div>
  );
}
