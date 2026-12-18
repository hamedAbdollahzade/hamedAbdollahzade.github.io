"use client";

import "./motionIntro.css";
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
        const motion = new URLSearchParams(location.search).get("intro") !== "hand";
        if (motion) cover.classList.add("motion-intro");
        const timer = window.setTimeout(dismiss, motion ? 4200 : 3500);
        import("./animations/studioHand").then(module => module.mount(signal, !motion && !cover.hidden))
            .catch(error => console.warn("Handcraft unavailable", error))
            .finally(() => {
                if (!motion && !signal.aborted) {
                    clearTimeout(timer);
                    dismiss();
                }
            });
        return () => {
            clearTimeout(timer);
            controller.abort();
            cover.classList.remove("motion-intro");
        };
    }, [reduced]);
    return <div ref={curtain} className="studio-curtain" aria-hidden="true">
        <svg viewBox="0 0 400 140" direction="ltr">
            <g className="disciplines" textAnchor="middle">
                <text x="65" y="76">UI Design</text>
                <text x="200" y="76">Development</text>
                <text x="335" y="76">Motion Design</text>
            </g>
            <g className="wordmark" fill="none" stroke="currentColor" strokeWidth="10">
                {[
                    "M21 45 L35 92 H40 L56 55 L72 92 H77 L91 45",
                    "M150 47 H104 V91 H150 M104 69 H146",
                    "M165 69 H198 A11 11 0 0 1 198 91 H165 V47 H196 A11 11 0 0 1 196 69",
                    "M225 42 V96",
                    "M242 96 V47 H246 L285 91 H289 V42",
                    "M332 46 A27 23 0 1 1 331.99 46 Z",
                ].map((d,i) => <path key={d} d={d} pathLength="1" style={{animationDelay: 1.53 + i * .235 + "s"}}/>)}
            </g>
            <text className="byline" x="200" y="121" textAnchor="middle">Hamed Abdollahzade</text>
            <circle className="spark" r="6"/>
        </svg>
    </div>;
}
