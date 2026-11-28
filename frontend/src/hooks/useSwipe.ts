import { useRef } from "react";
import type { TouchEvent } from "react";

const MIN_DISTANCE = 50; // px a finger must travel sideways to count as a swipe

/**
 * Touch handlers that turn a horizontal swipe into onNext (finger moves left)
 * or onPrev (finger moves right). Mostly-vertical drags are ignored, so the
 * page still scrolls. Spread the result onto the element and give it
 * `touch-pan-y`, so the browser leaves sideways gestures to us.
 */
export function useSwipe(onNext: () => void, onPrev: () => void) {
    const start = useRef<{ x: number; y: number } | null>(null);

    return {
        onTouchStart: (e: TouchEvent) => {
            const t = e.touches[0];
            start.current = { x: t.clientX, y: t.clientY };
        },
        onTouchEnd: (e: TouchEvent) => {
            const from = start.current;
            start.current = null;
            if (!from) return;
            const t = e.changedTouches[0];
            const dx = t.clientX - from.x;
            const dy = t.clientY - from.y;
            if (Math.abs(dx) < MIN_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) return;
            if (dx < 0) onNext();
            else onPrev();
        },
        onTouchCancel: () => {
            start.current = null;
        },
    };
}
