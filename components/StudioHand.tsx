"use client";

import {useEffect} from "react";
import {useReducedMotion} from "./animations/useReducedMotion";

export default function StudioHand() {
    const reduced = useReducedMotion();
    useEffect(() => {
        if (reduced || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const controller = new AbortController();
        import("./animations/studioHand").then(module => module.mount(controller.signal))
            .catch(error => console.warn("Handcraft unavailable", error));
        return () => controller.abort();
    }, [reduced]);
    return null;
}
