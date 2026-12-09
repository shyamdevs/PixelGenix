import { useEffect, useRef } from "react";
import * as THREE from "three";

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/**
 * Pointer input for the 3D room: hover (ray cast), drag / swipe to look round, click / tap to open a work.
 * Returns a ref with the live state the frame loop reads: { pointer: {x, y, inside}, drag: {down, yaw, pitch, ...} }.
 * touch-action is `pan-y` on the canvas, so a vertical swipe still scrolls the page (Lenis / native) and a horizontal swipe looks round.
 */
export function useGalleryInput({ element, camera, meshesRef, onOpen }) {
  const input = useRef({ pointer: { x: 0, y: 0, inside: false }, drag: { down: false, x: 0, y: 0, yaw: 0, pitch: 0, moved: 0, pending: 0, ring: true, ang: 0 } });
  const openRef = useRef(onOpen);
  openRef.current = onOpen;

  useEffect(() => {
    if (!element) return undefined;
    const { pointer, drag } = input.current;
    const raycaster = new THREE.Raycaster();
    const setPointer = e => { const r = element.getBoundingClientRect(); pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1; pointer.y = -(((e.clientY - r.top) / r.height) * 2 - 1); pointer.inside = true; };
    // angle of the pointer around the centre of the canvas (screen space, clockwise = increasing)
    const angleOf = e => { const r = element.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); };
    const onMove = e => {
      if (e.pointerType !== "touch") setPointer(e);
      if (!drag.down) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
      if (drag.moved <= 8) { drag.ang = angleOf(e); return; }
      if (drag.ring) {
        // seen from above: the ring follows the cursor round its centre, like turning a wheel
        const a = angleOf(e); let da = a - drag.ang; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
        drag.ang = a; drag.pending += da;
      } else {
        // inside the room: dragging sideways spins the whole wall round, endlessly
        drag.pending += dx * 0.0042;
        drag.pitch = clamp(drag.pitch + dy * 0.003, -0.32, 0.32);
      }
    };
    const onLeave = () => { pointer.inside = false; };
    const onDown = e => { drag.down = true; drag.x = e.clientX; drag.y = e.clientY; drag.moved = 0; drag.ang = angleOf(e); try { element.setPointerCapture(e.pointerId); } catch { /* ignore */ } };
    const onUp = e => {
      const wasClick = drag.moved <= 8; drag.down = false;
      try { element.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
      if (!wasClick) return;
      setPointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(meshesRef.current.filter(Boolean), false);
      if (e.pointerType === "touch") pointer.inside = false;
      if (hits.length) openRef.current?.(hits[0].object.userData.slot);
    };
    const onCancel = () => { drag.down = false; pointer.inside = false; };
    element.addEventListener("pointermove", onMove); element.addEventListener("pointerleave", onLeave);
    element.addEventListener("pointerdown", onDown); element.addEventListener("pointerup", onUp); element.addEventListener("pointercancel", onCancel);
    return () => {
      element.removeEventListener("pointermove", onMove); element.removeEventListener("pointerleave", onLeave);
      element.removeEventListener("pointerdown", onDown); element.removeEventListener("pointerup", onUp); element.removeEventListener("pointercancel", onCancel);
    };
  }, [element, camera, meshesRef]);

  return input;
}
