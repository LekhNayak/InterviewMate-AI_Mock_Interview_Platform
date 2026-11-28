import { useLayoutEffect, useRef } from "react";

interface Options {
    /** Narrower than this (the element's own width), the page flows and scrolls instead. */
    minWidth?: number;
    /** A window shorter than this also lets the page flow, so no panel gets squeezed. */
    minHeight?: number;
}

/**
 * Gives an element the height left between its top and the bottom of the window, so a
 * page fits the screen and its panels scroll instead of the page. Only where there is
 * room for that: on narrow or short screens the height is left to the content.
 */
export function useFillViewport<T extends HTMLElement>({ minWidth = 0, minHeight = 520 }: Options = {}) {
    const ref = useRef<T>(null);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;
        const fit = () => {
            const top = el.getBoundingClientRect().top;
            const room = window.innerHeight - top;
            const fill = el.clientWidth >= minWidth && window.innerHeight >= minHeight;
            el.style.height = fill ? `${Math.max(360, room)}px` : "";
            el.dataset.fill = fill ? "true" : "false";
        };
        fit();
        // The width changes with the window and with the sidebar opening or closing.
        const observer = new ResizeObserver(fit);
        observer.observe(el);
        window.addEventListener("resize", fit);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", fit);
        };
    }, [minWidth, minHeight]);
    return ref;
}
