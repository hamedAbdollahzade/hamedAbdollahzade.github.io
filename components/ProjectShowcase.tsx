"use client";

import {Children, useEffect, useRef, useState, type CSSProperties, type ReactNode} from "react";
import type {Locale} from "@/lib/locale";
import {ChevronIcon, GridIcon, LayersIcon} from "./Icons";
import {useReducedMotion} from "./animations/useReducedMotion";
import "./project-showcase.css";

export default function ProjectShowcase({locale, children}: {locale: Locale; children: ReactNode}) {
    const fa = locale === "fa";
    const cards = Children.toArray(children);
    const [showThreeDimensional, setShowThreeDimensional] = useState(false);
    const carousel = showThreeDimensional && cards.length > 1;
    const reducedMotion = useReducedMotion();
    const [paused, setPaused] = useState(false);
    const [hovering, setHovering] = useState(false);
    const [visible, setVisible] = useState(false);
    const stage = useRef<HTMLDivElement>(null);
    const drag = useRef<number | null>(null);
    const dragged = useRef(false);
    const lastWheel = useRef(-Infinity);
    const touch = useRef([0, 0]);
    const autoPlay = !paused && !reducedMotion;
    const [active, setActive] = useState(0);
    const number = new Intl.NumberFormat(locale);
    const direction = fa ? -1 : 1;

    useEffect(() => {
        const element = stage.current;
        if (!carousel || !element || !("IntersectionObserver" in window)) return;
        const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .4), {threshold: .4});
        observer.observe(element);
        return () => observer.disconnect();
    }, [carousel]);

    useEffect(() => {
        if (!carousel || !autoPlay || !visible || hovering) return;
        const timer = window.setInterval(() => {
            if (!document.hidden) setActive(current => (current + 1) % cards.length);
        }, 5200);
        return () => window.clearInterval(timer);
    }, [autoPlay, carousel, cards.length, hovering, visible]);

    function move(step: number) {
        setPaused(true);
        setActive(current => (current + step + cards.length) % cards.length);
    }

    return (
        <div className="project-showcase">
            {cards.length > 1 && (
                <div className="project-showcase-toolbar">
                    <div className="project-showcase-options" role="group" aria-label={fa ? "چیدمان نمونه‌کارها" : "Project layout"}>
                        <button className="project-showcase-button" type="button" aria-pressed={!carousel} onClick={() => setShowThreeDimensional(false)}>
                            <GridIcon/>{fa ? "شبکه‌ای" : "Grid"}
                        </button>
                        <button className="project-showcase-button" type="button" aria-pressed={carousel} onClick={() => setShowThreeDimensional(true)}>
                            <LayersIcon/>{fa ? "نمای سه‌بعدی" : "3D view"}
                        </button>
                    </div>
                    {carousel && (
                        <div className="project-showcase-navigation" onKeyDown={event => {
                            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                            event.preventDefault();
                            move((event.key === "ArrowRight" ? 1 : -1) * direction);
                        }}>
                            <button className="project-showcase-button" data-previous type="button" aria-label={fa ? "نمونه‌کار قبلی" : "Previous project"} onClick={() => move(-1)}><ChevronIcon/></button>
                            <span aria-live={autoPlay ? "off" : "polite"} aria-atomic="true">{number.format(active + 1)} {fa ? "از" : "of"} {number.format(cards.length)}</span>
                            <button className="project-showcase-button" data-next type="button" aria-label={fa ? "نمونه‌کار بعدی" : "Next project"} onClick={() => move(1)}><ChevronIcon/></button>
                            {!reducedMotion && (
                                <button className="project-showcase-button" type="button" onClick={() => setPaused(value => !value)}>
                                    {paused ? (fa ? "پخش" : "Play") : (fa ? "توقف" : "Pause")}
                                </button>
                            )}
                        </div>
                    )}
                </div>
            )}
            <div ref={stage} className={carousel ? "project-showcase-stage" : "grid grid--cards"}
                onDragStart={e => { if (carousel) e.preventDefault(); }}
                onPointerDown={e => {
                    dragged.current = false;
                    if (!carousel || e.pointerType !== "mouse" || e.button !== 0) return;
                    drag.current = e.clientX;
                    (e.target as Element).setPointerCapture(e.pointerId);
                }}
                onPointerCancel={() => { drag.current = null; }}
                onPointerUp={e => {
                    if (!carousel || drag.current === null) return;
                    const dx = drag.current - e.clientX;
                    drag.current = null;
                    if (Math.abs(dx) < 32) return;
                    dragged.current = true;
                    move(Math.sign(dx) * direction);
                }}
                onClickCapture={e => {
                    if (!carousel || !e.detail) return;
                    if (dragged.current) {
                        e.preventDefault();
                        e.stopPropagation();
                        dragged.current = false;
                        return;
                    }
                    if ((e.target as Element).closest("a")) return;
                    const box = e.currentTarget.getBoundingClientRect();
                    move((e.clientX < box.left + box.width/2 ? -1 : 1) * direction);
                }}
                onWheel={event => {
                    const delta = event.shiftKey ? event.deltaY : event.deltaX;
                    if (!carousel || Math.abs(delta) < 12 || event.timeStamp - lastWheel.current < 650) return;
                    lastWheel.current = event.timeStamp;
                    move(Math.sign(delta) * direction);
                }}
                onTouchStart={event => {
                    const point = event.touches[0];
                    touch.current = [point.clientX, point.clientY];
                }}
                onTouchEnd={event => {
                    if (!carousel || event.touches.length) return;
                    const point = event.changedTouches[0];
                    const dx = touch.current[0] - point.clientX;
                    if (Math.abs(dx) > Math.max(50, Math.abs(touch.current[1] - point.clientY) * 2))
                        move(Math.sign(dx) * direction);
                }}
                onPointerEnter={event => { if (event.pointerType === "mouse") setHovering(true); }}
                onPointerLeave={() => setHovering(false)}
                onFocusCapture={() => { if (carousel) setPaused(true); }}>
                {cards.map((card, index) => {
                    let offset = (index - active + cards.length) % cards.length;
                    if (offset > cards.length / 2) offset -= cards.length;
                    const style = {
                        "--card-offset": offset * direction,
                        "--card-distance": Math.abs(offset),
                        "--card-layer": 6 - Math.abs(offset),
                    } as CSSProperties;
                    return (
                        <div className="project-showcase-card" key={index} data-current={index === active}
                            data-distant={Math.abs(offset) > 2} inert={carousel && index !== active}
                            style={carousel ? style : undefined}>
                            {card}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
