"use client";

import {useEffect} from "react";
import {BRAND} from "@/data/services";

import {useLocale} from "./LocaleProvider";

function skipIntro() {
    document.documentElement.classList.remove("intro-on");
}

export default function IntroLoader() {
    const {t} = useLocale();

    useEffect(() => {
        if (!document.documentElement.classList.contains("intro-on")) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") skipIntro();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, []);

    return (
        <div className="intro" id="site-intro">
            <span className="sr-only" role="status">{t.intro.label(BRAND.name)}</span>
            <div className="matrix-rain" aria-hidden="true">
                {Array.from({length: 32}, (_, i) => <span key={i} style={{animationDelay: `-${(i * 0.73) % 2}s`}}>
                    {i % 2 ? "0101ア001カ101" : "10カ110イ0010"}
                </span>)}
            </div>
            <strong dir="ltr" className="matrix-name" aria-hidden="true">{BRAND.name}</strong>
            <button type="button" className="intro-skip" onClick={skipIntro}>{t.intro.skip}</button>
        </div>
    );
}
