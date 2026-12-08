"use client";

import {useEffect, useRef} from "react";
import type {mountProjectStudio, StudioView} from "./projectStudioScene";

export default function StudioCanvas({view}: {view: StudioView}) {
    const hostRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<ReturnType<typeof mountProjectStudio> | null>(null);
    const latestView = useRef(view);

    useEffect(() => {
        latestView.current = view;
        sceneRef.current?.update(view);
    }, [view]);

    useEffect(() => {
        const host = hostRef.current;
        if (!host || !("IntersectionObserver" in window)) return;
        let mounted = true;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry?.isIntersecting) return;
            observer.disconnect();
            void import("./projectStudioScene").then(({mountProjectStudio}) => {
                if (mounted) sceneRef.current = mountProjectStudio(host, latestView.current);
            }).catch(() => {
                // Keep the interactive HTML preview when WebGL is unavailable.
            });
        }, {threshold: .12});
        observer.observe(host);
        return () => {
            mounted = false;
            observer.disconnect();
            sceneRef.current?.dispose();
            sceneRef.current = null;
        };
    }, []);

    return <div ref={hostRef} className="studio-canvas" aria-hidden="true"/>;
}
