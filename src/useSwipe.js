import { useRef } from "react";

// Ignore vertical scrolling and two-finger zoom. Keep the arrow buttons for keyboards.
export function useSwipe(onSwipe) {
  const start = useRef(null);
  return {
    onTouchStart(event) {
      start.current = event.touches.length === 1 ? event.touches[0] : null;
    },
    onTouchEnd(event) {
      if (!start.current) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.current.clientX;
      const dy = end.clientY - start.current.clientY;
      start.current = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy))
        onSwipe(dx < 0 ? 1 : -1);
    },
  };
}
