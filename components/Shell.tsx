"use client";
import {TILE_VIEWPORT} from "@/lib/tileMenu";
import TileMenu from "./TileMenu";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {Fragment, useEffect, useRef, useState} from "react";
import type {ReactNode} from "react";
import {getBrand, getDevelopers, getProjects, getServices} from "@/data/localized";
import {PROJECT_REQUEST_PATH, localePath, parsePath} from "@/lib/locale";
import Footer from "./Footer";
import {BookIcon, ChevronIcon, CloseIcon, FolderIcon, HomeIcon, InfoIcon, LayersIcon, MailIcon, MenuIcon, PlusIcon} from "./Icons";
import {useLocale} from "./LocaleProvider";
import SiteSearch from "./SiteSearch";
import "./site-shell.css";

export interface Crumb {label: string; href?: string}

export default function Shell({children, crumbs, intro, background}: {children: ReactNode; crumbs?: Crumb[]; intro?: ReactNode; background?: ReactNode}) {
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

    const links: {Icon?: typeof HomeIcon; label: string; href: string; active: boolean}[] = [
        {Icon: LayersIcon, label: t.nav.services, href: "/#services", active: path.startsWith("/services/")},
        {Icon: FolderIcon, label: t.nav.projects, href: "/#projects", active: path.startsWith("/projects/")},
        {Icon: BookIcon, label: t.nav.learn, href: "/blog/", active: path.startsWith("/blog/")},
        {Icon: InfoIcon, label: t.nav.about, href: "/about/", active: path === "/about/"},
        {Icon: MailIcon, label: t.contactUs, href: "/#contact", active: false},
    ];
    const extraLinks = [
        {label: fa ? "همهٔ پروژه‌ها" : "All projects", href: "/projects/", active: path === "/projects/"},
        {label: fa ? "دموی تعاملی" : "Interactive demo", href: "/#playground", active: false},
        {label: fa ? "آزمایشگاه کد" : "Code Lab", href: "/lab/", active: path === "/lab/"},
        {label: t.nav.developers, href: "/developers/", active: path.startsWith("/developers/")},
    ];
    const searchEntries = [
        ...getProjects(locale).map(project => ({title: project.title, href: to(`/projects/${project.slug}/`), category: t.project.kind, keywords: [project.slug, ...project.tech].join(" ")})),
        ...getServices(locale).map(service => ({title: service.title, href: to(`/services/${service.slug}/`), category: t.nav.services, keywords: [service.slug, ...service.tech].join(" ")})),
        ...getDevelopers(locale).map(developer => ({title: developer.name, href: to(`/developers/${developer.slug}/`), category: t.nav.developers, keywords: developer.nameEn})),
        {title: t.requestProject, href: to(PROJECT_REQUEST_PATH), category: brand.name},
        ...links.concat(extraLinks).map(item => ({title: item.label, href: to(item.href), category: brand.name})),
    ];

    function closeMenu() {
        menu.current?.close();
    }

    const [atCover, setAtCover] = useState(Boolean(intro));
    useEffect(() => {
        const cover = document.querySelector(".creative-cover .cover-brand");
        if (!cover) return;
        const observer = new IntersectionObserver(([entry]) => {
            setAtCover(entry.isIntersecting);
        });
        observer.observe(cover);
        return () => observer.disconnect();
    }, [intro]);

    const dockLinks = links.flatMap(({Icon, label, href, active}) => Icon ? [
        <Link className="site-dock-item" data-dock-kind={href === "/#services" ? "services" : href === "/#projects" ? "projects" : "secondary"} href={to(href)} key={href} aria-label={label}
            aria-current={active ? "page" : undefined}><Icon/><span>{href === "/#projects" ? (fa ? "آثار" : "Work") : label}</span></Link>,
    ] : []);

    return (
        <>
        {intro && <TileMenu locale={locale}/>}
        <div className="site-shell main" id="page-top" data-landing={Boolean(intro)} data-ab-experience={background ? "true" : undefined} data-cover={atCover ? "" : undefined}>
            {background && <><div className="ab-fixed-atmosphere" aria-hidden="true"/>{background}</>}
            <header className="site-dock">
                <nav aria-label={t.mainNav}>
                    <Link className="site-dock-item" data-dock-kind="home" href={intro ? "#intro" : to("/")} aria-label={t.homeLabel}
                        onClick={event => {
                            if (intro && matchMedia(TILE_VIEWPORT).matches) {
                                event.preventDefault();
                                location.hash = "";
                                window.scrollTo(0, 0);
                            }
                        }}
                        aria-current={atCover ? "page" : undefined}><HomeIcon/><span>{t.homeLabel}</span></Link>
                    {dockLinks.slice(0, 2)}
                    <Link className="site-dock-item site-dock-request" data-dock-kind="request" href={to(PROJECT_REQUEST_PATH)}
                        aria-label={t.requestShort}><PlusIcon/><span>{fa ? "شروع پروژه" : "Start project"}</span></Link>
                    {dockLinks.slice(2)}
                    <button className="site-dock-item" data-dock-kind="menu" type="button" ref={menuToggle}
                        aria-label={t.openMenu} aria-controls="site-menu" aria-expanded={menuOpen}
                        onClick={() => { menu.current?.showModal(); setMenuOpen(true); }}><MenuIcon/><span>{fa ? "منو" : "Menu"}</span></button>
                </nav>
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
                        <Link href={to(PROJECT_REQUEST_PATH)} onClick={closeMenu}>{t.requestProject}</Link>
                        <a href="/resume/" hrefLang="fa" onClick={closeMenu}>{t.footer.resume}</a>
                    </nav>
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
        </>
    );
}
