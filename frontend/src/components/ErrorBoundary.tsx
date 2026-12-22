import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

/**
 * Shows `fallback` when something inside cannot be drawn. Without it React unmounts
 * the whole app on an uncaught render error, and the page goes blank.
 */
export default class ErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error("This could not be shown:", error, info.componentStack);
    }

    render() {
        return this.state.failed ? this.props.fallback : this.props.children;
    }
}
