import { useSyncExternalStore } from "react";

/**
 * Whether the navigation drawer is open on small screens (below the lg breakpoint,
 * where the sidebar is hidden). The menu button in TopNav opens it; the Sidebar draws it.
 */
let open = false;
const listeners = new Set<() => void>();

export const setNavOpen = (value: boolean) => {
    if (open === value) return;
    open = value;
    listeners.forEach((l) => l());
};

export const useNavOpen = () =>
    useSyncExternalStore(
        (cb) => {
            listeners.add(cb);
            return () => listeners.delete(cb);
        },
        () => open,
    );
