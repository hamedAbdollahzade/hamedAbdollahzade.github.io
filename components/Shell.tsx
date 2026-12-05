"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {Fragment, useEffect, useRef, useState} from "react";
import type {ReactNode} from "react";
import {getBrand, getDevelopers, getProjects, getServices} from "@/data/localized";
import {localePath, parsePath} from "@/lib/locale";
import Avatar from "./Avatar";
import Footer from "./Footer";
import {ChatIcon, ChevronIcon, CloseIcon, FolderIcon, GridIcon, InfoIcon, LayersIcon, Logo, MenuIcon, BookIcon, PlusIcon, UsersIcon} from "./Icons";
import LanguageSwitch from "./LanguageSwitch";
import {useLocale} from "./LocaleProvider";
import SiteSearch from "./SiteSearch";
import ThemeToggle from "./ThemeToggle";
import "./studio.css";

const HOME_SECTIONS = ["projects", "services", "learn", "developers", "process", "faq", "contact"];
const MOBILE_LAYOUT = "(max-width: 700px)";

export interface Crumb { label: string; href?: string }

export default function Shell({children, crumbs}: {children: ReactNode; crumbs?: Crumb[]}) {
    const {locale, t} = useLocale();
    const fa = locale === "fa";
    const pathname = usePathname() || "/";
    const {path} = parsePath(pathname);
    const brand = getBrand(locale);
    const projects = getProjects(locale);
    const services = getServices(locale);
    const developers = getDevelopers(locale);
    const lead = developers[0];
    const to = (href: string) => localePath(locale, href);
    const number = new Intl.NumberFormat(locale);
    const isHome = path === "/";
    const briefLabel = fa ? "درخواست طراحی سایت" : "Web design request (Persian)";
    const workspace = fa ? "میز کار" : "Workspace";
    const [section, setSection] = useState("");
    const [collapsed, setCollapsed] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [date, setDate] = useState<Date>();
    const menu = useRef<HTMLDialogElement>(null);
    const menuToggle = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        setDate(new Date());
        try { setCollapsed(localStorage.getItem("webino-sidebar") === "collapsed"); } catch { /* browser storage may be disabled */ }
    }, []);

    useEffect(() => {
        if (!isHome) return;
        let frame = 0;
        function update() {
            frame = 0;
            const current = HOME_SECTIONS.filter(id => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= window.innerHeight * .35).at(-1);
            setSection(current ?? "");
        }
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
        update();
        window.addEventListener("scroll", onScroll, {passive: true});
        window.addEventListener("resize", onScroll);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, [isHome]);

    useEffect(() => { menu.current?.close(); }, [pathname]);
    useEffect(() => {
        const media = matchMedia(MOBILE_LAYOUT);
        const resize = () => { if (!media.matches) menu.current?.close(); };
        media.addEventListener("change", resize);
        return () => media.removeEventListener("change", resize);
    }, []);

    function toggleSidebar() {
        const next = !collapsed;
        setCollapsed(next);
        try { localStorage.setItem("webino-sidebar", next ? "collapsed" : "expanded"); } catch { /* browser storage may be disabled */ }
    }

    const items = [
        {label: workspace, href: "/", active: isHome && ["", "process", "faq", "contact"].includes(section), Icon: GridIcon},
        {label: t.nav.projects, href: "/#projects", active: isHome ? section === "projects" : path.startsWith("/projects/"), Icon: FolderIcon, count: projects.length},
        {label: t.nav.services, href: "/#services", active: isHome ? section === "services" : path.startsWith("/services/"), Icon: LayersIcon},
        {label: t.nav.developers, href: "/developers/", active: isHome ? section === "developers" : path.startsWith("/developers/"), Icon: UsersIcon},
        {label: t.nav.learn, href: "/blog/", active: isHome ? section === "learn" : path.startsWith("/blog/"), Icon: BookIcon},
        {label: t.nav.about, href: "/about/", active: path.startsWith("/about/"), Icon: InfoIcon},
    ];

    const searchEntries = [
        ...projects.map(project => ({title: project.title, href: to(`/projects/${project.slug}/`), category: t.project.kind, keywords: [project.slug, ...project.tech].join(" ")})),
        ...services.map(service => ({title: service.title, href: to(`/services/${service.slug}/`), category: t.nav.services, keywords: [service.slug, ...service.tech].join(" ")})),
        ...developers.map(developer => ({title: developer.name, href: to(`/developers/${developer.slug}/`), category: t.nav.developers, keywords: developer.nameEn})),
        ...items.slice(4).map(item => ({title: item.label, href: to(item.href), category: brand.name})),
    ];

    const brandLink = (onClick?: () => void) => (
        <Link className="studio-brand" href={to("/")} aria-label={`${brand.name} · ${t.brandHome}`} onClick={onClick}>
            <span className="studio-brand-mark"><Logo/></span><strong>{fa ? brand.fa : brand.name}</strong>
        </Link>
    );

    const navigation = (close?: () => void) => (
        <nav className="studio-nav" aria-label={t.mainNav}>
            {items.map(({label, href, active, Icon, count}) => (
                <Link href={to(href)} className="studio-nav-link" key={href} aria-label={label} title={label}
                    aria-current={active ? isHome && section ? "location" : "page" : undefined} onClick={close}>
                    <Icon/><span>{label}</span>{count !== undefined && <small>{number.format(count)}</small>}
                </Link>
            ))}
            <div className="studio-nav-tools">
                <Link className="studio-nav-link" href="/project-brief/" hrefLang="fa" aria-label={briefLabel} title={briefLabel}
                    aria-current={path === "/project-brief/" ? "page" : undefined} onClick={close}><PlusIcon/><span>{briefLabel}</span></Link>
                <Link className="studio-nav-link" href={to("/#contact")} aria-label={t.contactUs} title={t.contactUs} onClick={close}><ChatIcon/><span>{t.contactUs}</span></Link>
                <LanguageSwitch/>
                <ThemeToggle/>
            </div>
        </nav>
    );

    const lastCrumb = crumbs?.at(-1)?.label;
    const toggleLabel = collapsed ? (fa ? "باز کردن نوار کناری" : "Expand sidebar") : (fa ? "جمع کردن نوار کناری" : "Collapse sidebar");

    return (
        <div className="studio" data-collapsed={collapsed}>
            <aside className="studio-sidebar">
                {brandLink()}
                <button className="studio-collapse studio-icon-button" type="button" onClick={toggleSidebar}
                    aria-label={toggleLabel} title={toggleLabel} aria-expanded={!collapsed} aria-controls="desktop-navigation">
                    <ChevronIcon/>
                </button>
                <div id="desktop-navigation">{navigation()}</div>
            </aside>

            <dialog className="studio-drawer" id="site-menu" ref={menu} aria-label={t.mainNav}
                onClick={(event) => { if (event.target === event.currentTarget) menu.current?.close(); }}
                onClose={() => {
                    setMenuOpen(false);
                    if (matchMedia(MOBILE_LAYOUT).matches) menuToggle.current?.focus();
                }}>
                <div className="studio-drawer-body">
                    <div className="studio-drawer-heading">
                        {brandLink(() => menu.current?.close())}
                        <button className="studio-icon-button" type="button" aria-label={t.closeMenu} onClick={() => menu.current?.close()}><CloseIcon/></button>
                    </div>
                    {navigation(() => menu.current?.close())}
                </div>
            </dialog>

            <div className="studio-body main">
                <header className="studio-header">
                    <button className="studio-mobile-menu studio-icon-button" type="button" ref={menuToggle}
                        aria-label={t.openMenu} aria-controls="site-menu" aria-expanded={menuOpen}
                        onClick={() => { menu.current?.showModal(); setMenuOpen(true); }}>
                        <MenuIcon/>
                    </button>
                    <div className="studio-heading">
                        <span className="studio-heading-title">{isHome ? workspace : lastCrumb ?? workspace}</span>
                        {isHome && <span className="studio-heading-caption">{fa ? "طراحی و توسعهٔ وب" : "Web design and development"}</span>}
                    </div>
                    <div className="studio-header-tools">
                        {date && <time className="studio-date" dateTime={date.toISOString()}>
                            {new Intl.DateTimeFormat(locale, {day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Tehran"}).format(date)}
                        </time>}
                        <SiteSearch key={pathname} entries={searchEntries} label={fa ? "جستجو" : "Search"} empty={fa ? "نتیجه‌ای پیدا نشد." : "No results found."}/>
                        <Link className="studio-icon-button studio-header-chat" href="/project-brief/" hrefLang="fa" aria-label={briefLabel} title={briefLabel}><PlusIcon/><span>{t.requestShort}</span></Link>
                        {lead && <Link className="studio-header-avatar" href={to(`/developers/${lead.slug}/`)} title={lead.name} aria-label={lead.name}>
                            <Avatar name={lead.name} photo={lead.photo} size={38} alt=""/>
                        </Link>}
                    </div>
                </header>
                <main className="content" id="main-content" tabIndex={-1}>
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
                </main>
                <Footer/>
            </div>
        </div>
    );
}
