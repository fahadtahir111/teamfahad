"use client";

/**
 * HomeScene - "The Cold Open".
 *
 * The homepage choreography from the brief, driven entirely by scroll:
 *
 *   0.00 - 0.18   dark. the cooler sits far off, barely lit
 *   0.18 - 0.42   camera pushes in; both doors swing open on their hinges
 *   0.42 - 0.58   camera passes through the door plane - you are inside
 *   0.58 - 0.80   the four cans lift off the shelf into an arc
 *   0.80 - 1.00   the focused can comes forward and turns
 *
 * Scroll is read from the engine's scroll store inside useFrame rather than
 * from React state, so none of this re-renders the tree.
 *
 * Everything here is presentation. It never touches cart, price or order
 * state - see documentation/TECHNICAL-AUDIT.md section 6.
 */

import { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import type { Group } from "three";
import { Can } from "@/components/r3f/models/Can";
import { Fridge } from "@/components/r3f/models/Fridge";
import { FLAVOURS } from "@/lib/flavours";
import { getScrollProgress } from "@/engine/scrollProgress";
import type { SceneProps } from "@/engine/types";

/** Smoothstep between two scroll marks, clamped outside them. */
function span(p: number, a: number, b: number): number {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/**
 * Both models are authored in metres, so the can and the cooler must share a
 * scale or their sizes will not relate. The first pass scaled the can to 5.2
 * against a 1.55 cooler, which made each can over three times too large and
 * left them floating in front of the cabinet instead of standing in it.
 */
const WORLD_SCALE = 1.55;

/** Cooler placement; the can layout is derived from it. */
const FRIDGE_POS: [number, number, number] = [0, -1.25, -1.9];
/** Lowest shelf, in world units: fridge Y + shelf height * scale. */
const SHELF_Y = FRIDGE_POS[1] + 0.42 * WORLD_SCALE;
/** Just inside the cabinet, clear of the door plane. */
const SHELF_Z = FRIDGE_POS[2] + 0.1;

export function HomeScene({ quality }: SceneProps) {
  const { camera } = useThree();
  const rig = useRef<Group>(null);
  const cansRef = useRef<Group>(null);
  const [focused, setFocused] = useState(0);

  const still = quality.mode !== "full";
  const active = FLAVOURS[focused] ?? FLAVOURS[0];

  // Resting arc positions, computed once.
  const arc = useMemo(
    () =>
      FLAVOURS.map((_, i) => {
        const centred = i - (FLAVOURS.length - 1) / 2;
        return {
          // Standing on the shelf: tight, because the cabinet is only about
          // 1.2 world units wide inside.
          shelfX: centred * 0.27,
          shelfY: SHELF_Y,
          shelfZ: SHELF_Z,
          // Out in front of the cooler, spread into a readable arc.
          arcX: centred * 0.62,
          arcY: 0.02,
          arcZ: -0.35 - Math.abs(centred) * 0.18,
        };
      }),
    [],
  );

  useFrame((state, delta) => {
    // Under reduced motion hold a single composed frame.
    const p = still ? 0.62 : getScrollProgress();

    const approach = span(p, 0.0, 0.42);
    const enter = span(p, 0.42, 0.58);
    const lift = span(p, 0.58, 0.8);
    const feature = span(p, 0.8, 1.0);

    // Camera: far outside -> at the doors -> through the door plane.
    // The cooler is ~3 world units tall, so the opening frame needs real
    // distance or it reads as already being inside the cabinet.
    const z = 9.4 - approach * 5.6 - enter * 2.2 - feature * 0.4;
    const y = 0.55 - approach * 0.32 + enter * 0.06;
    camera.position.set(0, y, z);
    camera.lookAt(0, -0.08 + feature * 0.08, FRIDGE_POS[2] + 0.4);

    // Cans rise off the shelf into the arc, then the focused one steps out.
    const group = cansRef.current;
    if (group) {
      group.children.forEach((child, i) => {
        const a = arc[i];
        if (!a) return;
        const isFocus = i === focused;
        // Shelf -> arc, then the focused can steps forward out of the line.
        child.position.x = a.shelfX + (a.arcX - a.shelfX) * lift;
        child.position.y = a.shelfY + (a.arcY - a.shelfY) * lift;
        child.position.z =
          a.shelfZ +
          (a.arcZ - a.shelfZ) * lift +
          (isFocus ? feature * 0.85 : -feature * 0.25);
        if (!still) {
          // Only turn once they are off the shelf.
          child.rotation.y += delta * lift * (isFocus ? 0.6 : 0.16);
        }
      });
    }

    if (rig.current && !still) {
      // Barely-there drift so the shot never feels frozen.
      rig.current.position.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.012;
    }
  });

  return (
    <group ref={rig}>
      {/*
        Procedural studio environment. Built from Lightformers rather than
        drei's <Environment preset>, which fetches an HDRI from a CDN at
        runtime. The cans and the cooler are metal: without something to
        reflect they render almost black.
      */}
      <Environment resolution={quality.envMapResolution}>
        <Lightformer form="rect" intensity={2.0} position={[0, 3.5, 2.5]} scale={[9, 3, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={1.3} position={[-4, 1, 1]} scale={[3, 6, 1]} color={active.color} />
        <Lightformer form="rect" intensity={1.0} position={[4, 1, 1]} scale={[3, 6, 1]} color="#FF4A12" />
        <Lightformer form="ring" intensity={1.4} position={[0, -2, 2]} scale={6} color="#ffffff" />
      </Environment>

      <ambientLight intensity={0.22} />
      <directionalLight position={[3, 5, 4]} intensity={1.1} castShadow={quality.shadows} />
      {/* Cold interior spill from inside the cabinet. */}
      <pointLight position={[0, 1.1, -1.0]} intensity={2.4} distance={6} color="#cfe6ff" />
      {/* Brand key, tinted to the focused flavour. */}
      <pointLight position={[0, 0.4, 2.2]} intensity={1.1} distance={9} color={active.color} />

      <Fridge
        position={FRIDGE_POS}
        scale={WORLD_SCALE}
        doorOpen={still ? 1 : span(getScrollProgress(), 0.18, 0.42)}
      />

      <group ref={cansRef}>
        {FLAVOURS.map((f, i) => (
          <Can
            key={f.id}
            slug={f.slug}
            scale={WORLD_SCALE}
            position={[arc[i].shelfX, arc[i].shelfY, arc[i].shelfZ]}
            onSelect={() => setFocused(i)}
          />
        ))}
      </group>
    </group>
  );
}

export default HomeScene;
