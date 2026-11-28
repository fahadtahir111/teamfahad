"use client";

/**
 * FlavourWorldScene — the /flavours route's 3D layer.
 *
 * Current state: the four cans arranged in an arc on DEV placeholder geometry,
 * with a scene-level lighting rig. This exists to prove the engine path and to
 * build camera and composition against; it is NOT the finished flavour worlds
 * described in documentation/ANIMATION-SPECIFICATIONS.md section 3.
 *
 * Still outstanding before this becomes the real scene:
 * - Authentic can models and label textures (REQ-01..REQ-05)
 * - Per-flavour HDRIs (ENV-03). Until one ships there is no environment map,
 *   so the metal reads flatter than it should — that is expected, not a bug.
 * - Per-flavour environments, particles and the liquid wipe transition
 *
 * Boundary: this file reads only presentation data from src/lib/flavours.
 * It never touches cart, pricing or order state.
 */

import { useState } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { DevCanPlaceholder } from "@/components/r3f/models/DevCanPlaceholder";
import { FLAVOURS, type FlavourPresentation } from "@/lib/flavours";
import type { SceneProps } from "@/engine/types";

/**
 * Lays the cans out in a shallow arc, pushed well back and dropped below the
 * headline.
 *
 * This is a BACKDROP, not the subject. The first composition put the cans at
 * z = 0 at full scale and they fought the "EXPLORE ENERGY FLAVORS" headline
 * for attention — the copy became hard to read, which the brief rules out
 * ("Never sacrifice usability for animation"). Pushing them back and down
 * keeps the depth while leaving the text clearly legible on top.
 */
function arcPosition(index: number, count: number): [number, number, number] {
  const spread = 2.6;
  const centered = index - (count - 1) / 2;
  const x = centered * spread;
  // Sit below the headline band.
  const y = -1.9;
  // Well behind the DOM content, edges further back so the arc reads as depth.
  const z = -5.5 - Math.abs(centered) * 0.7;
  return [x, y, z];
}

export function FlavourWorldScene({ quality }: SceneProps) {
  const [activeId, setActiveId] = useState<FlavourPresentation["id"]>(
    FLAVOURS[0].id,
  );

  const animate = quality.mode === "full";
  const active = FLAVOURS.find((f) => f.id === activeId) ?? FLAVOURS[0];

  return (
    <>
      {/*
        Procedural studio environment.

        The cans use meshStandardMaterial at metalness 0.9. A metal has no
        diffuse response: it renders what it reflects. With point and
        directional lights alone it reflects nothing and reads as pure black
        against the dark page, which is exactly what happened before this was
        added — the cans were in the scene and invisible.

        Built from Lightformers rather than drei's <Environment preset>, which
        downloads an HDRI from a CDN at runtime. Everything here is generated
        locally, so the scene works offline and ships no third-party request.
        Replace with the authored HDRIs (ENV-01..ENV-03) when they land.
      */}
      <Environment resolution={quality.envMapResolution}>
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[0, 3, 4]}
          scale={[9, 4, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          position={[-5, 1, 2]}
          scale={[4, 7, 1]}
          color={active.color}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          position={[5, 1, 2]}
          scale={[4, 7, 1]}
          color="#FF4500"
        />
        <Lightformer
          form="ring"
          intensity={1.6}
          position={[0, -2.5, 3]}
          scale={7}
          color="#ffffff"
        />
      </Environment>

      {/* Lighting rig. Lives at scene level so cost stays constant regardless
          of how many cans are on stage. */}
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[4, 6, 5]}
        intensity={1.6}
        castShadow={quality.shadows}
      />
      <directionalLight position={[-5, 2, -4]} intensity={0.5} />
      {/* Brand key light, tinted to the active flavour. */}
      <pointLight
        position={[0, 1.5, 4]}
        intensity={1.2}
        distance={14}
        color={active.color}
      />

      {FLAVOURS.map((flavour, index) => (
        <DevCanPlaceholder
          key={flavour.id}
          color={flavour.color}
          position={arcPosition(index, FLAVOURS.length)}
          scale={0.95}
          isActive={flavour.id === activeId}
          animate={animate}
          glow={flavour.id === activeId}
          onSelect={() => setActiveId(flavour.id)}
        />
      ))}
    </>
  );
}

export default FlavourWorldScene;
