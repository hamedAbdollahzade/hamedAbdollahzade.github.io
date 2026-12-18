"use client";

import {useEffect, useRef} from "react";
import {useReducedMotion} from "./animations/useReducedMotion";

export default function StudioHand() {
    const reduced = useReducedMotion();
    const curtain = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const cover = curtain.current!;
        if (reduced || matchMedia("(prefers-reduced-motion: reduce)").matches) {
            cover.hidden = true;
            return;
        }
        const controller = new AbortController();
        const {signal} = controller;
        const dismiss = () => { cover.hidden = true; };
        if (location.hash || scrollY > 0) dismiss();
        for (const event of ["pointerdown", "keydown", "scroll"])
            window.addEventListener(event, dismiss, {once:true, signal});
        const timer = window.setTimeout(dismiss, 3500);
        import("./animations/studioHand").then(module => module.mount(signal, cover))
            .catch(error => console.warn("Handcraft unavailable", error))
            .finally(() => { clearTimeout(timer); dismiss(); });
        return () => { clearTimeout(timer); controller.abort(); };
    }, [reduced]);
    return <div ref={curtain} className="studio-curtain" aria-hidden="true"/>;
}
