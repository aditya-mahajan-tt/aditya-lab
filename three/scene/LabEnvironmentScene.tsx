"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, MathUtils, type Points } from "three";
import type { FallbackReason, QualityTier } from "@/lib/quality";
import { cloud, type Subject } from "@/components/cosmos/cloud";
import { FirstFrame } from "@/three/systems/FirstFrame";
import { PerformanceManager } from "@/three/systems/PerformanceManager";

type Props = {
  subject: Subject;
  tier: Exclude<QualityTier, "low">;
  onReady: () => void;
  onDowngrade: (tier: QualityTier) => void;
  onGiveUp: (reason: FallbackReason) => void;
};

// One draw call. The third light channel is the physical diameter of each grain.
// Reveal the new subject in a wave travelling out from the centre.
const vertexShader = `
  attribute vec3 light;
  uniform float scalePx;
  uniform float elapsed;
  varying vec3 flux;
  void main(){
    float age = smoothstep(0.,.48,elapsed-length(position.xy)*.0007);
    vec3 p = position * mix(.82,1.,age);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
    float diameter = light.z*scalePx;
    gl_PointSize = max(1.45, diameter*1.11);
    float flicker = 1.+.12*sin(elapsed*1.9+position.y*.04+position.x*.015);
    // A pulse moves along the active green traces, leaving the frame readable.
    flicker += light.y*.7*pow(.5+.5*cos(length(position)*.058-elapsed*3.),5.);
    vec3 tint = mix(vec3(.95,.98,1.), vec3(.56,1.19,.12), light.y);
    flux = tint * (.58+.62*age)*light.x*flicker * clamp(diameter/1.25,.65,1.);
  }`;
const fragmentShader = `
  varying vec3 flux;
  void main(){
    vec2 v = gl_PointCoord*2.-1.;
    float weight = max(0.,1.-dot(v,v));
    gl_FragColor = vec4(flux*weight*weight,1.);
  }`;

export function LabEnvironmentScene({ subject, tier, onReady, onDowngrade, onGiveUp }: Props) {
  const model = useMemo(() => cloud(subject), [subject]);
  const ref = useRef<Points>(null);
  const uniforms = useMemo(() => ({ scalePx: { value: 1 }, elapsed: { value: 0 } }), []);
  useFrame(({ size, gl, pointer }, delta) => {
    const object = ref.current;
    if (!object) return;
    const dt = Math.min(delta, 0.05);
    const t = (uniforms.elapsed.value += Math.min(0.2, delta));
    const scale = Math.min(size.width / 600, size.height / 440);
    object.scale.setScalar(scale);
    uniforms.scalePx.value = scale * gl.getPixelRatio();
    const swing = subject === "identity" ? 0.06 : 0.21;
    object.rotation.y = MathUtils.damp(
      object.rotation.y,
      swing * (Math.sin(t * 0.38) + pointer.x * 1.4),
      4,
      dt,
    );
    object.rotation.x = MathUtils.damp(
      object.rotation.x,
      swing * (0.25 * Math.sin(t * 0.63) - pointer.y * 0.65),
      4,
      dt,
    );
  });
  return (
    <>
      <color attach="background" args={["#070809"]} />
      <points ref={ref} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[model.positions, 3]} />
          <bufferAttribute attach="attributes-light" args={[model.light, 3]} />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
      <FirstFrame onReady={onReady} />
      <PerformanceManager tier={tier} onDowngrade={onDowngrade} onGiveUp={onGiveUp} />
    </>
  );
}
