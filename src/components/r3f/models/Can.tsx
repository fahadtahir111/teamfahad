"use client";

/**
 * A BUBBLOE can, loaded from the glTF built by blender/build_assets.py.
 *
 * Each flavour is its own file because each carries its own label texture.
 * The geometry is identical, so the scenes keep the instance count low by
 * reusing these rather than building cans from primitives.
 */

import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import type { Group } from "three";
import type { FlavourPresentation } from "@/lib/flavours";

export interface CanProps {
  slug: FlavourPresentation["slug"];
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  onSelect?: () => void;
  onPointerOver?: () => void;
  onPointerOut?: () => void;
}

export function Can({
  slug,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  onSelect,
  onPointerOver,
  onPointerOut,
}: CanProps) {
  const { scene } = useGLTF(`/models/can-${slug}.glb`);
  // Clone per instance: the same cached glTF scene cannot sit at four places
  // in the graph at once.
  const model = useMemo(() => scene.clone(true) as Group, [scene]);

  return (
    <primitive
      object={model}
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={onSelect}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
    />
  );
}

export default Can;
