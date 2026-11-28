"use client";

/**
 * DEV_Can_Placeholder — TEMPORARY development geometry. NOT a deliverable.
 *
 * Recovered and adapted from commit 7a01314 (src/components/FlavorCan3D.tsx),
 * which ran on this exact Next 16.1.1 / React 19.2.3 / reactCompiler config.
 *
 * It exists so camera paths, scene composition and animation timing can be
 * built and reviewed before authentic packaging arrives. Per the brief it must
 * never ship as the final can: that is blocked on REQ-01..REQ-05 in
 * documentation/ASSET-MANIFEST.md (label artwork, dieline, reference photos).
 *
 * Changes from the original:
 * - Dropped unused imports (useTexture, MeshTransmissionMaterial, Text3D).
 * - Removed the per-can point lights. The original attached one rim light and
 *   one conditional glow light to every can, so a four-can scene carried eight
 *   dynamic lights. Lighting now belongs to the scene; `glow` is opt-in for the
 *   single focused can.
 * - Honours reduced motion: with `animate={false}` nothing moves.
 */

import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Cylinder } from "@react-three/drei";
import { useSpring, animated } from "@react-spring/three";
import type { Group } from "three";

export interface DevCanPlaceholderProps {
  /** Flavour colour, e.g. the DB product `color` value. */
  color: string;
  position?: [number, number, number];
  scale?: number;
  onSelect?: () => void;
  isActive?: boolean;
  /** Set false under reduced motion: no float, no spin, no hover growth. */
  animate?: boolean;
  /** Opt-in coloured light. Use for the focused can only. */
  glow?: boolean;
}

export function DevCanPlaceholder({
  color,
  position = [0, 0, 0],
  scale = 1,
  onSelect,
  isActive = false,
  animate = true,
  glow = false,
}: DevCanPlaceholderProps) {
  const groupRef = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);

  const { springScale } = useSpring({
    springScale: !animate
      ? scale
      : hovered
        ? scale * 1.15
        : isActive
          ? scale * 1.1
          : scale,
    config: { tension: 300, friction: 20 },
  });

  useFrame((state) => {
    const group = groupRef.current;
    if (!group || !animate || hovered) return;
    group.position.y =
      position[1] + Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    group.rotation.y += 0.005;
  });

  return (
    <animated.group
      ref={groupRef}
      position={position}
      scale={springScale}
      onClick={onSelect}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Body. Proportions are a placeholder: real dimensions need REQ-02. */}
      <Cylinder args={[0.5, 0.5, 2, 32]} castShadow receiveShadow>
        <meshStandardMaterial
          color={color}
          metalness={0.9}
          roughness={0.1}
          envMapIntensity={1}
        />
      </Cylinder>

      {/* Lid */}
      <Cylinder args={[0.5, 0.45, 0.1, 32]} position={[0, 1.05, 0]} castShadow>
        <meshStandardMaterial color="#888888" metalness={1} roughness={0.2} />
      </Cylinder>

      {/* Base */}
      <Cylinder args={[0.5, 0.5, 0.1, 32]} position={[0, -1.05, 0]} castShadow>
        <meshStandardMaterial color="#666666" metalness={1} roughness={0.3} />
      </Cylinder>

      {/* Pull tab */}
      <Cylinder args={[0.15, 0.15, 0.05, 16]} position={[0, 1.15, 0]}>
        <meshStandardMaterial color="#AAAAAA" metalness={1} roughness={0.1} />
      </Cylinder>

      {glow && (hovered || isActive) && (
        <pointLight intensity={hovered ? 2 : 1} distance={5} color={color} />
      )}
    </animated.group>
  );
}
