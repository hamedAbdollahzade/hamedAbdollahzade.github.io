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
            <div className="design-preview" aria-hidden="true">
                <div className="design-nav"><i/><i/><i/></div>
                <div className="design-layout"><i/><i/><i/></div>
                <div className="design-cards"><i/><i/><i/></div>
            </div>
            <button type="button" className="intro-skip" onClick={skipIntro}>{t.intro.skip}</button>
        </div>
    );
}
