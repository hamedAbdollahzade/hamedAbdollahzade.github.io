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
    var navigation = performance.getEntriesByType("navigation")[0];
    var reload = navigation && navigation.type === "reload";
    var home = ["/", "/en", "/en/"].includes(location.pathname);
    if (!reload && (!home || location.hash || (navigation && navigation.type === "back_forward"))) return;
    if (!reload && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    html.dataset.portfolioEntry = "loading";
    setTimeout(function () { delete html.dataset.portfolioEntry; }, 2100);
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
