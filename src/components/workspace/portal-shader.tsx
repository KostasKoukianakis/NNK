"use client";

import { ShaderGradient, ShaderGradientCanvas } from "@shadergradient/react";

export default function PortalShader() {
  return (
    <ShaderGradientCanvas
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      pixelDensity={1}
      pointerEvents="none"
      powerPreference="low-power"
      lazyLoad
    >
      <ShaderGradient
        control="props" type="waterPlane" animate="on"
        color1="#0747b6" color2="#83c8f5" color3="#e1f5ff"
        brightness={1.1} grain="off" lightType="3d" reflection={0.1}
        cDistance={4.5} cPolarAngle={90} cAzimuthAngle={180}
        positionX={0} positionY={0} positionZ={0}
        rotationX={0} rotationY={10} rotationZ={35}
        uAmplitude={0.7} uDensity={1.5} uFrequency={3}
        uSpeed={0.12} uStrength={0.6}
      />
    </ShaderGradientCanvas>
  );
}
