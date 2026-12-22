import Soundtrack from "./Soundtrack";
import ThemeToggle from "./ThemeToggle";
import LanguageSwitch from "./LanguageSwitch";
import ClickSound from "./ClickSound";
import type {ReactNode} from "react";
import {DIR} from "@/lib/locale";
import type {Locale} from "@/lib/locale";
import ChatWidget from "./ChatWidget";
import {LocaleProvider} from "./LocaleProvider";
import RevealInit from "./RevealInit";
import {UI} from "@/lib/ui";

/* Apply the saved theme before the first paint. */
const BOOT_SCRIPT = `(function () {
    var html = document.documentElement;
    html.classList.add("js");
    try {
        var saved = localStorage.getItem("webino-theme");
        html.dataset.theme = saved === "dark" || saved === "light" ? saved : ((location.pathname === "/" || location.pathname === "/en/") ? "dark" : "light");
    } catch (error) {
        html.dataset.theme = "light";
    }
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
            <ChatWidget/>
            <RevealInit/>
            <ClickSound/>
            <div className="site-corner-tools"><ThemeToggle/><LanguageSwitch/><Soundtrack/></div>
        </LocaleProvider>
        </body>
        </html>
    );
}
