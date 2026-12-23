"use client";

import {useEffect, useState} from "react";
import Link from "next/link";
import {getBrand, getServices} from "@/data/localized";
import {localePath, PROJECT_REQUEST_PATH} from "@/lib/locale";
import {AUTHOR, AUTHOR_EN, waLink} from "@/lib/site";
import {Logo} from "./Icons";
import {useLocale} from "./LocaleProvider";
import "./footer.css";

export default function Footer() {
    const {locale, t} = useLocale();
    const [expanded, setExpanded] = useState(true);
    useEffect(() => {
        const desktop = matchMedia("(min-width: 760px)");
        const update = () => setExpanded(desktop.matches);
        update();
        desktop.addEventListener("change", update);
        return () => desktop.removeEventListener("change", update);
    }, []);
    const brand = getBrand(locale);
    const to = (path: string) => localePath(locale, path);

    return (
        <footer className="site-footer">
            <div className="footer-frame">
                <div className="footer-masthead"><div className="footer-brand"><a className="brand" href={to("/#intro")}><span className="brand-mark"><Logo/></span><span>{brand.name}</span></a><p>{t.footer.about(brand.city)}</p></div><Link className="footer-project-link" href={to(PROJECT_REQUEST_PATH)}>{t.requestShort} <span aria-hidden="true">↗</span></Link></div>
                <div className="footer-grid">
                    <nav aria-label={t.footer.services}><details open={expanded}><summary>{t.footer.services}</summary><ul>{getServices(locale).map(s=><li key={s.slug}><Link href={to(`/services/${s.slug}/`)}>{s.title}</Link></li>)}</ul></details></nav>
                    <nav aria-label={locale === "fa" ? "دسترسی سریع" : "Quick links"}><details open={expanded}><summary>{locale === "fa" ? "دسترسی سریع" : "Quick links"}</summary><ul><li><Link href={to("/projects/")}>{t.footer.projects}</Link></li><li><Link href={to("/about/")}>{t.footer.aboutUs}</Link></li><li><Link href={to("/developers/")}>{t.footer.developers}</Link></li><li><Link href={to("/blog/")}>{t.footer.learn}</Link></li><li><a href="/resume/">{t.footer.resume}</a></li><li><Link href={to("/#faq")}>{t.footer.faq}</Link></li></ul></details></nav>
                    <nav aria-label={t.footer.contact}><details open={expanded}><summary>{t.footer.contact}</summary><ul><li><a href={`tel:${brand.phone}`} dir="ltr">{brand.phoneDisplay}</a></li><li><a href={waLink(t.chat.defaultWa)} target="_blank" rel="noopener noreferrer">{t.footer.whatsapp}</a></li><li><a href={`mailto:${brand.email}`} dir="ltr">{brand.email}</a></li><li><a href="https://github.com/hamedAbdollahzade" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1a11 11 0 0 0-3.5 21.4v-3c-3.4.7-3.4-1.6-4.9-2.7 2-.3 2 2.4 4.9 1.4l.6-1.6C4 16 3 10 5.7 7.6L6 4.9l3 1.2a10 10 0 0 1 6 0l3-1.2.3 2.7C21 10 20 16 15 16.5l.6 1.6v4.3A11 11 0 0 0 12 1Z"/></svg></a> <a href="https://www.linkedin.com/in/hamed-abdollahzade" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9h4v12H3zm6 0h4v1.6C16 7 21 8 21 14v7h-4v-7c0-3-4-3-4 0v7H9z"/><circle cx="5" cy="5" r="2.2" fill="currentColor"/></svg></a></li></ul></details></nav>
                </div>
                <p className="footer-copyright"><a href="#page-top">{locale === "fa" ? "بازگشت به بالا" : "Back to top"} ↑</a>© {new Date().getFullYear()} {brand.name}. {t.footer.rights} <span>{t.footer.madeBy} <Link href={to("/developers/hamed-abdollahzade/")}>{locale === "fa" ? AUTHOR : AUTHOR_EN}</Link></span></p>
            </div>
        </footer>
    );
}
