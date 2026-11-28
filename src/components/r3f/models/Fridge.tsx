"use client";

/**
 * The cooler, loaded from glTF, with its two doors exposed so a scene can
 * swing them.
 *
 * blender/build_assets.py puts each door's origin ON ITS HINGE EDGE, so the
 * doors open correctly by rotating about Y. Rotating a door whose origin sits
 * at its centre looks wrong, which is why the origins are set in Blender
 * rather than corrected here.
 */

import { useEffect, useMemo, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import type { Group, Object3D } from "three";

export interface FridgeProps {
  position?: [number, number, number];
  scale?: number;
  /** 0 shut, 1 fully open. */
  doorOpen?: number;
  /** Degrees each door swings at doorOpen = 1. */
  maxAngleDeg?: number;
}

export function Fridge({
  position = [0, 0, 0],
  scale = 1,
  doorOpen = 0,
  maxAngleDeg = 115,
}: FridgeProps) {
  const { scene } = useGLTF("/models/fridge.glb");
  const model = useMemo(() => scene.clone(true) as Group, [scene]);
  const doors = useRef<{ left?: Object3D; right?: Object3D }>({});

  useEffect(() => {
    doors.current.left = model.getObjectByName("Fridge_Door_L_Frame");
    doors.current.right = model.getObjectByName("Fridge_Door_R_Frame");
  }, [model]);

  useEffect(() => {
    const rad = (maxAngleDeg * Math.PI) / 180;
    if (doors.current.left) doors.current.left.rotation.y = rad * doorOpen;
    if (doors.current.right) doors.current.right.rotation.y = -rad * doorOpen;
  }, [doorOpen, maxAngleDeg]);

  return <primitive object={model} position={position} scale={scale} />;
}

export default Fridge;
