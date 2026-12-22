import { Loader2 } from "lucide-react";

/** Shown while a page's code loads. */
export default function PageLoader() {
    return (
        <div role="status" className="flex h-full min-h-64 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            <span className="sr-only">Loading</span>
        </div>
    );
}
