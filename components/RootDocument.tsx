import {TILE_VIEWPORT} from "@/lib/tileMenu";
import Soundtrack from "./Soundtrack";
import LanguageSwitch from "./LanguageSwitch";
import ClickSound from "./ClickSound";
import type {ReactNode} from "react";
import {DIR} from "@/lib/locale";
import type {Locale} from "@/lib/locale";
import ChatWidget from "./ChatWidget";
import {LocaleProvider} from "./LocaleProvider";
import RevealInit from "./RevealInit";
import {UI} from "@/lib/ui";

import {worlds} from "@/lib/worlds";
import "./worlds.css";
const BOOT_SCRIPT = `(function () {
    var html = document.documentElement;
    html.classList.add("js");
    html.dataset.theme = "dark";
    try {
        var world = localStorage.getItem("webino-world");
        if (${JSON.stringify(worlds.map(w=>w.id))}.includes(world)) html.dataset.world = world;
        if (["/", "/en/", "/en"].includes(location.pathname) && !location.hash && !matchMedia(${JSON.stringify(TILE_VIEWPORT)}).matches &&
            !matchMedia("(prefers-reduced-motion: reduce)").matches && !sessionStorage.getItem("webino:intro:eyes")) {
            html.dataset.waking = "";
            // Release the pre-hydration cover if the app bundle fails to start.
            window.addEventListener("load", function () {
                setTimeout(function () { delete html.dataset.waking; }, 3000);
            }, {once:true});
        }
    } catch {}
    if ((location.pathname === "/" || location.pathname === "/en/") && location.hash === "#project-request") {
        location.replace(location.pathname === "/en/" ? "/en/project-request/" : "/project-request/");
    }
})();`;

const PRELOAD: Record<Locale, string[]> = {
    fa: ["vazirmatn-arabic-wght-normal.woff2", "vazirmatn-latin-wght-normal.woff2"],
    en: ["vazirmatn-latin-wght-normal.woff2"],
};

/** The <html> document shared by both languages' root layouts. */
export default function RootDocument({locale, children}: {locale: Locale; children: ReactNode}) {
    return (
        <html lang={locale} dir={DIR[locale]} data-theme="dark" data-world="galaxy" suppressHydrationWarning>
        <head>
            {PRELOAD[locale].map((f) => <link key={f} rel="preload" href={`/fonts/${f}`} as="font" type="font/woff2" crossOrigin=""/>)}
            <link rel="stylesheet" href="/fonts/site-fonts.css"/>
            <script dangerouslySetInnerHTML={{__html: BOOT_SCRIPT}}/>
        </head>
        <body>
        <LocaleProvider locale={locale}>
            <a className="skip-link" href="#main-content">{UI[locale].skipToContent}</a>
            {children}
            <ChatWidget/>
            <RevealInit/>
            <ClickSound/>
            <div className="site-corner-tools"><LanguageSwitch/><Soundtrack/></div>
        </LocaleProvider>
        </body>
        </html>
    );
}
