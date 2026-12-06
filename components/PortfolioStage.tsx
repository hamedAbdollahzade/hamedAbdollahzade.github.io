"use client";

import Image from "next/image";
import Link from "next/link";
import {useEffect, useMemo, useRef, useState} from "react";
import type {KeyboardEvent, PointerEvent} from "react";
import {preload} from "react-dom";
import {localePath, type Locale} from "@/lib/locale";
import {AUTHOR, AUTHOR_EN} from "@/lib/site";
import {ChevronIcon, CloseIcon} from "./Icons";
import PortfolioArtwork from "./PortfolioArtwork";
import "./portfolio.css";

export interface PortfolioWork {
    slug: string;
    title: string;
    fullTitle: string;
    image: string;
    tile: string;
    description: string;
    tech: string[];
}

const COPY = {
    fa: {
        role: "طراح و توسعه‌دهندهٔ وب",
        introduction: "در وبینو وب‌سایت، فروشگاه و اپلیکیشن وب طراحی می‌کنم.",
        explore: "کاوش نمونه‌کارها",
        gallery: "گالری نمونه‌کارها",
        preview: "پیش‌نمایش",
        details: "مشاهدهٔ جزئیات پروژه",
        previous: "پروژهٔ قبلی",
        next: "پروژهٔ بعدی",
        all: "فهرست پروژه‌ها",
        back: "بازگشت به معرفی",
        close: "بستن پیش‌نمایش",
    },
    en: {
        role: "Web designer & developer",
        introduction: "At Webino, I design and build websites, online stores and web apps.",
        explore: "Explore the work",
        gallery: "Project gallery",
        preview: "Preview",
        details: "View project details",
        previous: "Previous project",
        next: "Next project",
        all: "Project index",
        back: "Back to intro",
        close: "Close preview",
    },
};

export default function PortfolioStage({locale, works, portrait}: {locale: Locale; works: PortfolioWork[]; portrait: string}) {
    const fa = locale === "fa";
    const displayFont = fa ? "/fonts/noto-naskh-arabic-arabic-600-normal.woff2" : "/fonts/instrument-serif-latin-400-italic.woff2";
    preload(displayFont, {as: "font", type: "font/woff2", crossOrigin: "anonymous"});
    const copy = COPY[locale];
    const images = useMemo(() => works.map(work => work.tile), [works]);
    const number = new Intl.NumberFormat(locale, {minimumIntegerDigits: 2});
    const [gallery, setGallery] = useState(false);
    const [index, setIndex] = useState(0);
    const [previewOpen, setPreviewOpen] = useState(false);
    const current = works[index];
    const next = works[(index + 1) % works.length];
    const previous = works[(index + works.length - 1) % works.length];
    const stage = useRef<HTMLElement>(null);
    const view = useRef<HTMLDivElement>(null);
    const galleryFocus = useRef<HTMLDivElement>(null);
    const explore = useRef<HTMLAnchorElement>(null);
    const dialog = useRef<HTMLDialogElement>(null);
    const projectButton = useRef<HTMLButtonElement>(null);
    const swipeStart = useRef<{x: number; y: number} | null>(null);
    const ignoreClick = useRef(false);

    useEffect(() => {
        function syncHash() {
            const active = window.location.hash === "#showcase";
            setGallery(active);
            if (!active) dialog.current?.close();
        }
        syncHash();
        window.addEventListener("hashchange", syncHash);
        return () => window.removeEventListener("hashchange", syncHash);
    }, []);

    useEffect(() => {
        if (gallery) galleryFocus.current?.focus({preventScroll: true});
        else if (window.location.hash === "#intro") explore.current?.focus({preventScroll: true});
    }, [gallery]);

    useEffect(() => {
        const intro = stage.current;
        if (gallery || !intro || !works.length) return;
        let distance = 0;
        let lastEvent = 0;

        function enterOnScroll(event: WheelEvent) {
            if (!intro || Math.abs(intro.getBoundingClientRect().top) > 4 || event.ctrlKey || event.metaKey
                || event.shiftKey || event.deltaY <= 0 || event.deltaY < Math.abs(event.deltaX)) return;
            event.preventDefault();
            const now = performance.now();
            if (now - lastEvent > 180) distance = 0;
            distance += wheelPixels(event, event.deltaY);
            lastEvent = now;
            if (distance >= 72) window.location.hash = "showcase";
        }

        intro.addEventListener("wheel", enterOnScroll, {passive: false});
        return () => intro.removeEventListener("wheel", enterOnScroll);
    }, [gallery, works.length]);

    useEffect(() => {
        const surface = view.current;
        if (!gallery || !surface || works.length < 2) return;
        let delta = 0;
        let previousTick = 0;
        let lastEvent = 0;

        function onWheel(event: WheelEvent) {
            if (event.ctrlKey || event.metaKey || event.shiftKey) return;
            const distance = Math.abs(event.deltaX) > Math.abs(event.deltaY)
                ? event.deltaX * (fa ? -1 : 1)
                : event.deltaY;
            if (distance === 0) return;
            event.preventDefault();
            const now = performance.now();
            if (now - lastEvent > 180) delta = 0;
            lastEvent = now;
            delta += wheelPixels(event, distance);
            if (Math.abs(delta) < 52 || now - previousTick < 360) return;
            const step = Math.sign(delta);
            setIndex(value => (value + step + works.length) % works.length);
            previousTick = now;
            delta = 0;
        }

        surface.addEventListener("wheel", onWheel, {passive: false});
        return () => surface.removeEventListener("wheel", onWheel);
    }, [fa, gallery, works.length]);

    function move(step: number) {
        setIndex(value => (value + step + works.length) % works.length);
    }

    function keyNavigation(event: KeyboardEvent<HTMLDivElement>) {
        if (previewOpen || works.length < 2 || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "Escape") {
            window.location.hash = "intro";
            return;
        }
        if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        if (event.key === "Home") setIndex(0);
        else if (event.key === "End") setIndex(works.length - 1);
        else move(event.key === "ArrowDown" || event.key === (fa ? "ArrowLeft" : "ArrowRight") ? 1 : -1);
    }

    function openPreview() {
        const preview = dialog.current;
        if (!preview || preview.open) return;
        preview.showModal();
        setPreviewOpen(true);
    }

    function finishTouch(event: PointerEvent<HTMLDivElement>) {
        const start = swipeStart.current;
        swipeStart.current = null;
        if (!start) return;
        const distance = event.clientX - start.x;
        if (Math.abs(distance) >= 45 && works.length > 1) {
            ignoreClick.current = true;
            move(Math.sign(distance) * (fa ? 1 : -1));
        } else if (event.target === projectButton.current && Math.hypot(distance, event.clientY - start.y) < 12) {
            openPreview();
        }
    }

    return (
        <section className="portfolio-stage" id="showcase" aria-labelledby="portfolio-name" ref={stage}
            data-gallery={gallery} data-preview={previewOpen}>
            <span className="portfolio-anchor" id="intro" aria-hidden="true"/>
            <PortfolioArtwork portrait={portrait} images={images} gallery={gallery} index={index}/>

            <div className="portfolio-intro" inert={gallery}>
                <h1 className="portfolio-name" id="portfolio-name">{fa ? AUTHOR : AUTHOR_EN}</h1>
                <div className="portfolio-intro-row">
                    <div className="portfolio-intro-copy">
                        <p className="portfolio-role">{copy.role}</p>
                        <p>{copy.introduction}</p>
                    </div>
                    {current && (
                        <div className="portfolio-intro-actions">
                            <a className="portfolio-action portfolio-action--solid portfolio-explore" ref={explore} href="#projects" onClick={event => {
                                if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
                                event.preventDefault();
                                window.location.hash = "showcase";
                            }}>
                                {copy.explore}<span><ChevronIcon/></span>
                            </a>
                            <a className="portfolio-index-link" href="#projects">{copy.all}</a>
                        </div>
                    )}
                </div>
            </div>

            {gallery && current && (
                <div className="portfolio-gallery" ref={galleryFocus} tabIndex={-1} role="region" aria-label={copy.gallery} onKeyDown={keyNavigation}>
                    <div className="portfolio-gallery-space" ref={view}
                        onPointerDown={event => {
                            ignoreClick.current = false;
                            if (event.pointerType === "touch") swipeStart.current = {x: event.clientX, y: event.clientY};
                        }}
                        onPointerUp={finishTouch}
                        onPointerCancel={() => { swipeStart.current = null; }}>
                        <div className="portfolio-stack">
                            {works.length > 1 && <>
                                <Image className="portfolio-stack-card portfolio-stack-card--previous" src={previous.image} alt="" width={560} height={374}/>
                                <Image className="portfolio-stack-card portfolio-stack-card--next" src={next.image} alt="" width={560} height={374}/>
                            </>}
                            <button type="button" className="portfolio-project" ref={projectButton} aria-haspopup="dialog"
                                aria-label={`${copy.preview} — ${current.fullTitle}`}
                                onClick={event => {
                                    if (ignoreClick.current && event.detail > 0) { ignoreClick.current = false; return; }
                                    openPreview();
                                }}>
                                <Image key={current.slug} src={current.image} alt="" width={560} height={374}/>
                                <span className="portfolio-project-open" aria-hidden="true">{copy.preview}</span>
                            </button>
                        </div>
                    </div>
                    <div className="portfolio-gallery-footer">
                        <div className="portfolio-selection" aria-live="polite" aria-atomic="true">
                            <span dir={fa ? "rtl" : "ltr"} className="portfolio-count">{number.format(index + 1)} <span>/</span> {number.format(works.length)}</span>
                            <h2>{current.title}</h2>
                        </div>
                        <div className="portfolio-gallery-actions">
                            {works.length > 1 && <div className="portfolio-arrows">
                                <button className="portfolio-action portfolio-arrow portfolio-arrow--previous" type="button" aria-label={copy.previous} title={copy.previous} onClick={() => move(-1)}><ChevronIcon/></button>
                                <button className="portfolio-action portfolio-arrow portfolio-arrow--next" type="button" aria-label={copy.next} title={copy.next} onClick={() => move(1)}><ChevronIcon/></button>
                            </div>}
                            <a className="portfolio-index-link" href="#projects">{copy.all}</a>
                            <a className="portfolio-action portfolio-action--solid" href="#intro">{copy.back}</a>
                        </div>
                    </div>
                </div>
            )}

            {current && (
                <dialog className="portfolio-preview" ref={dialog} aria-labelledby="portfolio-preview-title"
                    onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
                    onClose={() => setPreviewOpen(false)}>
                    <div className="portfolio-preview-body">
                        <div className="portfolio-preview-actions">
                            <button type="button" className="portfolio-action portfolio-arrow" aria-label={copy.close} title={copy.close}
                                onClick={() => dialog.current?.close()}><CloseIcon/></button>
                            <Link className="portfolio-action portfolio-action--solid" href={localePath(locale, `/projects/${current.slug}/`)}>{copy.details} <span aria-hidden="true">↗</span></Link>
                        </div>
                        <h2 id="portfolio-preview-title">{current.fullTitle}</h2>
                        <p>{current.description}</p>
                        <Image className="portfolio-preview-image" src={current.image} alt={current.title} width={1100} height={734} loading="lazy"/>
                        <ul className="portfolio-preview-tech" dir="ltr">
                            {current.tech.map(tech => <li key={tech}>{tech}</li>)}
                        </ul>
                    </div>
                </dialog>
            )}
        </section>
    );
}

function wheelPixels(event: WheelEvent, distance: number) {
    if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return distance * 18;
    if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) return distance * 80;
    return distance;
}
