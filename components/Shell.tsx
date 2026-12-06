"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {Fragment, useEffect, useRef, useState} from "react";
import type {ReactNode} from "react";
import {getBrand, getDevelopers, getProjects, getServices} from "@/data/localized";
import {localePath, parsePath} from "@/lib/locale";
import Footer from "./Footer";
import {ChevronIcon, CloseIcon, Logo, MenuIcon} from "./Icons";
import LanguageSwitch from "./LanguageSwitch";
import {useLocale} from "./LocaleProvider";
import SiteSearch from "./SiteSearch";
import ThemeToggle from "./ThemeToggle";
import "./site-shell.css";

export interface Crumb {label: string; href?: string}

export default function Shell({children, crumbs, intro}: {children: ReactNode; crumbs?: Crumb[]; intro?: ReactNode}) {
    const {locale, t} = useLocale();
    const fa = locale === "fa";
    const pathname = usePathname() || "/";
    const {path} = parsePath(pathname);
    const brand = getBrand(locale);
    const to = (href: string) => localePath(locale, href);
    const menu = useRef<HTMLDialogElement>(null);
    const menuToggle = useRef<HTMLButtonElement>(null);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => { menu.current?.close(); }, [pathname]);

    const links = [
        {label: t.nav.services, href: "/#services", active: path.startsWith("/services/")},
        {label: t.nav.projects, href: "/#projects", active: path.startsWith("/projects/")},
        {label: t.nav.learn, href: "/blog/", active: path.startsWith("/blog/")},
        {label: t.nav.about, href: "/about/", active: path === "/about/"},
        {label: t.contactUs, href: "/#contact", active: false},
    ];
    const extraLinks = [
        {label: fa ? "قالب‌های پیشنهادی" : "Design templates", href: "/#templates", active: false},
        {label: t.nav.developers, href: "/developers/", active: path.startsWith("/developers/")},
    ];
    const searchEntries = [
        ...getProjects(locale).map(project => ({title: project.title, href: to(`/projects/${project.slug}/`), category: t.project.kind, keywords: [project.slug, ...project.tech].join(" ")})),
        ...getServices(locale).map(service => ({title: service.title, href: to(`/services/${service.slug}/`), category: t.nav.services, keywords: [service.slug, ...service.tech].join(" ")})),
        ...getDevelopers(locale).map(developer => ({title: developer.name, href: to(`/developers/${developer.slug}/`), category: t.nav.developers, keywords: developer.nameEn})),
        ...links.concat(extraLinks).map(item => ({title: item.label, href: to(item.href), category: brand.name})),
    ];

    function closeMenu() {
        menu.current?.close();
    }

    return (
        <div className="site-shell main" data-landing={Boolean(intro)}>
            <header className="site-masthead">
                <div className="site-masthead-inner">
                    <a className="site-wordmark" href={intro ? "#intro" : to("/")} aria-label={`${brand.name} · ${t.brandHome}`}>
                        <Logo/><span lang={locale} dir={fa ? "rtl" : "ltr"}>{fa ? brand.fa : brand.name}</span>
                    </a>
                    <nav className="site-primary-nav" aria-label={t.mainNav}>
                        {links.map(({label, href, active}) => href.includes("#")
                            ? <a href={to(href)} key={href} aria-current={active ? "true" : undefined}>{label}</a>
                            : <Link href={to(href)} key={href} aria-current={active ? "page" : undefined}>{label}</Link>)}
                    </nav>
                    <div className="site-masthead-tools">
                        <Link className="btn site-request" href="/project-brief/" hrefLang="fa">{t.requestShort}</Link>
                        <LanguageSwitch/>
                        <button className="site-menu-trigger" type="button" ref={menuToggle}
                            aria-label={t.openMenu} aria-controls="site-menu" aria-expanded={menuOpen}
                            onClick={() => { menu.current?.showModal(); setMenuOpen(true); }}><MenuIcon/></button>
                    </div>
                </div>
            </header>
            <dialog className="site-menu" id="site-menu" ref={menu} aria-labelledby="site-menu-title"
                onClick={event => { if (event.target === event.currentTarget) closeMenu(); }}
                onClose={() => { setMenuOpen(false); menuToggle.current?.focus(); }}>
                <div className="site-menu-inner">
                    <div className="site-menu-heading">
                        <h2 id="site-menu-title">{t.mainNav}</h2>
                        <button className="site-menu-trigger" type="button" aria-label={t.closeMenu} onClick={closeMenu}><CloseIcon/></button>
                    </div>
                    <SiteSearch key={pathname} entries={searchEntries} label={fa ? "جست‌وجو در سایت" : "Search the site"}
                        empty={fa ? "نتیجه‌ای پیدا نشد." : "No results found."} onNavigate={closeMenu}/>
                    <nav className="site-menu-links" aria-label={t.mainNav}>
                        {links.concat(extraLinks).map(({label, href, active}) => href.includes("#")
                            ? <a href={to(href)} key={href} onClick={closeMenu}>{label}</a>
                            : <Link href={to(href)} key={href} aria-current={active ? "page" : undefined} onClick={closeMenu}>{label}</Link>)}
                        <Link href="/project-brief/" hrefLang="fa" onClick={closeMenu}>{fa ? "درخواست طراحی سایت" : "Web design request (Persian)"}</Link>
                        <a href="/resume/" hrefLang="fa" onClick={closeMenu}>{t.footer.resume}</a>
                    </nav>
                    <div className="site-menu-tools"><LanguageSwitch/><ThemeToggle/></div>
                </div>
            </dialog>
            <main className="site-main" id="main-content" tabIndex={-1}>
                {intro}
                <div className="content">
                    {crumbs && crumbs.length > 0 && (
                        <nav className="crumbs" aria-label={t.breadcrumbs}>
                            <Link href={to("/")}>{t.homeLabel}</Link>
                            {crumbs.map((crumb, index) => (
                                <Fragment key={crumb.label}>
                                    <ChevronIcon/>
                                    {crumb.href && index < crumbs.length - 1 ? <Link href={crumb.href}>{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
                                </Fragment>
                            ))}
                        </nav>
                    )}
                    {children}
                </div>
            </main>
            <Footer/>
        </div>
    );
}
