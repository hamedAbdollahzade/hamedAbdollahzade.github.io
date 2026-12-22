"use client";

import Link from "next/link";
import {getBrand, getServices} from "@/data/localized";
import {localePath, PROJECT_REQUEST_PATH} from "@/lib/locale";
import {AUTHOR, AUTHOR_EN, waLink} from "@/lib/site";
import {Logo} from "./Icons";
import {useLocale} from "./LocaleProvider";
import "./footer.css";

export default function Footer() {
    const {locale, t} = useLocale();
    const brand = getBrand(locale);
    const to = (path: string) => localePath(locale, path);

    return (
        <footer className="site-footer">
            <div className="footer-frame">
                <div className="footer-masthead"><div className="footer-brand"><a className="brand" href={to("/#intro")}><span className="brand-mark"><Logo/></span><span>{brand.name}</span></a><p>{t.footer.about(brand.city)}</p></div><Link className="footer-project-link" href={to(PROJECT_REQUEST_PATH)}>{t.requestShort} <span aria-hidden="true">↗</span></Link></div>
                <div className="footer-grid">
                    <nav aria-label={t.footer.services}><h2>{t.footer.services}</h2><ul>{getServices(locale).map(s=><li key={s.slug}><Link href={to(`/services/${s.slug}/`)}>{s.title}</Link></li>)}</ul></nav>
                    <nav aria-label={locale === "fa" ? "دسترسی سریع" : "Quick links"}><h2>{locale === "fa" ? "دسترسی سریع" : "Quick links"}</h2><ul><li><Link href={to("/#projects")}>{t.footer.projects}</Link></li><li><Link href={to("/about/")}>{t.footer.aboutUs}</Link></li><li><Link href={to("/developers/")}>{t.footer.developers}</Link></li><li><Link href={to("/blog/")}>{t.footer.learn}</Link></li><li><a href="/resume/">{t.footer.resume}</a></li><li><Link href={to("/#faq")}>{t.footer.faq}</Link></li></ul></nav>
                    <nav aria-label={t.footer.contact}><h2>{t.footer.contact}</h2><ul><li><a href={`tel:${brand.phone}`} dir="ltr">{brand.phoneDisplay}</a></li><li><a href={waLink(t.chat.defaultWa)} target="_blank" rel="noopener noreferrer">{t.footer.whatsapp}</a></li><li><a href={`mailto:${brand.email}`} dir="ltr">{brand.email}</a></li><li><a href="https://github.com/hamedAbdollahzade" target="_blank" rel="noopener noreferrer">GitHub</a></li><li><a href="https://www.linkedin.com/in/hamed-abdollahzade" target="_blank" rel="noopener noreferrer">LinkedIn</a></li></ul></nav>
                </div>
                <p className="footer-copyright">© {new Date().getFullYear()} {brand.name}. {t.footer.rights} <span>{t.footer.madeBy} <Link href={to("/developers/hamed-abdollahzade/")}>{locale === "fa" ? AUTHOR : AUTHOR_EN}</Link></span></p>
            </div>
        </footer>
    );
}
