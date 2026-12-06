import type {ReactNode} from "react";
import {DIR} from "@/lib/locale";
import type {Locale} from "@/lib/locale";
import ChatWidget from "./ChatWidget";
import {LocaleProvider} from "./LocaleProvider";
import PortfolioEntry from "./PortfolioEntry";
import RevealInit from "./RevealInit";
import {UI} from "@/lib/ui";

/* Apply the saved theme and prepare the loading screen before the first paint. */
const BOOT_SCRIPT = `(function () {
    var html = document.documentElement;
    html.classList.add("js");
    try {
        html.dataset.theme = localStorage.getItem("webino-theme") === "dark" ? "dark" : "light";
    } catch (error) {
        html.dataset.theme = "light";
    }
    if (!["/", "/en", "/en/"].includes(location.pathname) || location.hash) return;
    if (performance.getEntriesByType("navigation")[0]?.type === "back_forward") return;

    html.dataset.portfolioEntry = "loading";
    var started = performance.now();
    function finish() { delete html.dataset.portfolioEntry; }
    var fallback = setTimeout(finish, 12000);
    window.addEventListener("load", function () {
        var fonts = document.fonts ? document.fonts.ready : Promise.resolve();
        Promise.resolve(fonts).finally(function () {
            clearTimeout(fallback);
            var minTime = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 800;
            setTimeout(finish, Math.max(0, minTime - (performance.now() - started)));
        });
    }, {once: true});
    window.addEventListener("pagehide", finish, {once: true});
    window.addEventListener("keydown", function (event) {
        if (event.key === "Escape" || event.key === "Tab") finish();
    });
})();`;

const PRELOAD: Record<Locale, string[]> = {
    fa: ["vazirmatn-arabic-wght-normal.woff2", "vazirmatn-latin-wght-normal.woff2"],
    en: ["vazirmatn-latin-wght-normal.woff2"],
};

/** The <html> document shared by both languages' root layouts. */
export default function RootDocument({locale, children}: {locale: Locale; children: ReactNode}) {
    return (
        <html lang={locale} dir={DIR[locale]} data-theme="light" suppressHydrationWarning>
        <head>
            {PRELOAD[locale].map((f) => <link key={f} rel="preload" href={`/fonts/${f}`} as="font" type="font/woff2" crossOrigin=""/>)}
            <link rel="stylesheet" href="/fonts/site-fonts.css"/>
            <script dangerouslySetInnerHTML={{__html: BOOT_SCRIPT}}/>
        </head>
        <body>
        <LocaleProvider locale={locale}>
            <a className="skip-link" href="#main-content">{UI[locale].skipToContent}</a>
            {children}
            <PortfolioEntry label={locale === "fa" ? "در حال آماده‌سازی صفحه" : "Preparing the page"}/>
            <ChatWidget/>
            <RevealInit/>
        </LocaleProvider>
        </body>
        </html>
    );
}
