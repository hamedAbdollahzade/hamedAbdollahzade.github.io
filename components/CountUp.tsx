"use client";

import {useEffect, useRef, useState} from "react";
import type {Locale} from "@/lib/locale";

export default function CountUp({value, locale}: {value: number; locale: Locale}) {
    const ref = useRef<HTMLSpanElement>(null);
    const [count, setCount] = useState(value);
    useEffect(() => {
        if (!ref.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let frame = 0;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            const start = performance.now();
            function tick(now: number) {
                const progress = Math.min(1, Math.max(0, (now - start) / 800));
                setCount(Math.round(value * progress));
                if (progress < 1) frame = requestAnimationFrame(tick);
            }
            frame = requestAnimationFrame(tick);
        });
        observer.observe(ref.current);
        return () => { observer.disconnect(); cancelAnimationFrame(frame); };
    }, [value]);
    return <span ref={ref} style={{color:"inherit", fontSize:"inherit"}}>{count.toLocaleString(locale)}</span>;
}
