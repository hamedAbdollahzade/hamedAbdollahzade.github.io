"use client";

import {useEffect, useRef} from "react";
import {PORTRAIT_OUTLINE, PORTRAIT_SIZE, seededRandom} from "./PortfolioArtwork";
import "./portfolio-entry.css";

const PALETTE = ["#9be3cb", "#c5eadd", "#f0eee7", "#91aed3"];

function makeParticles(bounds: DOMRect, title: HTMLElement | null, portrait: HTMLCanvasElement | null) {
    const {width, height} = bounds;
    const mask = document.createElement("canvas");
    const spacing = Math.max(4.5, width / 280);
    mask.width = Math.ceil(width / spacing);
    mask.height = Math.ceil(height / spacing);
    const context = mask.getContext("2d", {willReadFrequently: true});
    if (!context) return [];

    context.scale(1 / spacing, 1 / spacing);
    context.textAlign = "center";
    context.textBaseline = "middle";
    if (title && portrait) {
        context.save();
        const scale = portrait.clientWidth / PORTRAIT_SIZE;
        const stage = portrait.closest(".portfolio-stage")?.getBoundingClientRect();
        context.translate((stage?.left ?? 0) - bounds.left + portrait.offsetLeft - portrait.clientWidth / 2,
            (stage?.top ?? 0) - bounds.top + portrait.offsetTop);
        context.scale(scale, scale);
        const light = context.createRadialGradient(222, 130, 23, 222, 210, 252);
        light.addColorStop(0, "#fffe");
        light.addColorStop(.58, "#fff9");
        light.addColorStop(1, "#fff2");
        context.fillStyle = light;
        context.fill(new Path2D(PORTRAIT_OUTLINE));
        context.restore();

        const rule = getComputedStyle(title);
        const text = document.createRange();
        text.selectNodeContents(title);
        const textBounds = text.getBoundingClientRect();
        context.direction = rule.direction === "rtl" ? "rtl" : "ltr";
        context.font = `${rule.fontStyle} ${rule.fontWeight} ${rule.fontSize} ${rule.fontFamily}`;
        if ("letterSpacing" in context) context.letterSpacing = rule.letterSpacing === "normal" ? "0px" : rule.letterSpacing;
        context.fillStyle = "#fff";
        context.fillText(title.textContent ?? "", textBounds.left + textBounds.width / 2 - bounds.left,
            textBounds.top + textBounds.height / 2 - bounds.top, textBounds.width);
    } else {
        const fontFamily = getComputedStyle(document.body).fontFamily;
        context.font = `650 ${Math.min(width * .18, height * .2, 164)}px ${fontFamily}`;
        context.direction = "ltr";
        context.fillStyle = "#fff";
        context.fillText("Webino-Dev", width / 2, height * .48, width * .82);
    }

    const data = context.getImageData(0, 0, mask.width, mask.height).data;
    const random = seededRandom(194);
    const particles = [];
    for (let row = 0; row < mask.height; row++) {
        for (let column = 0; column < mask.width; column++) {
            const light = data[(row * mask.width + column) * 4 + 3] / 255;
            if (light < .12 || random() > light * .85) continue;
            const x = (column + random() * .28) * spacing;
            const y = (row + random() * .28) * spacing;
            const angle = random() * Math.PI * 2;
            const distance = .22 + random() * .54;
            particles.push({
                x, y,
                offsetX: Math.cos(angle) * width * distance,
                offsetY: Math.sin(angle) * height * distance,
                curl: (random() - .5) * 125,
                delay: random() * .38,
                colour: PALETTE[Math.floor(random() * PALETTE.length)],
                brightness: .4 + light * .55,
                size: .75 + light * .5 + random() * 1.5,
            });
        }
    }
    return particles;
}

export default function PortfolioEntry({label}: {label: string}) {
    const canvas = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const root = document.documentElement;
        if (root.dataset.portfolioEntry !== "loading") return;

        const surface = canvas.current;
        if (!surface) { delete root.dataset.portfolioEntry; return; }
        const stage = !location.hash || location.hash === "#intro" ? document.querySelector(".portfolio-stage") : null;
        const title = stage?.querySelector<HTMLElement>(".portfolio-name") ?? null;
        const portrait = stage?.querySelector<HTMLCanvasElement>(".portfolio-portrait") ?? null;
        const context = surface?.getContext("2d");

        const preferences = matchMedia("(prefers-reduced-motion: reduce)");
        const started = performance.now();
        let frame = 0;
        let width = 0;
        let height = 0;
        let progress = 0;
        let lastFrame = 0;
        let lastPaint = 0;
        let particles: ReturnType<typeof makeParticles> = [];
        let fontsReady = document.fonts.status === "loaded";
        let finished = false;

        function resize() {
            if (finished || !surface || !context || preferences.matches) return;
            const bounds = surface.getBoundingClientRect();
            const ratio = Math.min(devicePixelRatio || 1, 1.5);
            width = bounds.width;
            height = bounds.height;
            if (width <= 0 || height <= 0) return;
            surface.width = Math.round(width * ratio);
            surface.height = Math.round(height * ratio);
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
            particles = makeParticles(bounds, title, portrait);
        }

        function draw(now: number) {
            if (!surface || root.dataset.portfolioEntry !== "loading") { finish(); return; }
            if (!context || preferences.matches) {
                if (now - started >= 350) finish();
                else frame = requestAnimationFrame(draw);
                return;
            }
            const elapsed = lastFrame ? Math.min(42, now - lastFrame) : 0;
            lastFrame = now;
            const limit = (!portrait || portrait.dataset.settled === "true") && fontsReady ? 1 : .79;
            progress = Math.min(limit, progress + elapsed / 780);
            if (now - lastPaint > 25) {
                lastPaint = now;
                context.clearRect(0, 0, width, height);
                for (const particle of particles) {
                    const local = Math.max(0, (progress - particle.delay) / (1 - particle.delay));
                    const remaining = (1 - local) ** 3.35;
                    const x = particle.x + particle.offsetX * remaining;
                    const y = particle.y + particle.offsetY * remaining + Math.sin(local * Math.PI) * particle.curl * (1 - local);
                    context.globalAlpha = particle.brightness * (.18 + .82 * local);
                    context.fillStyle = particle.colour;
                    context.fillRect(x, y, particle.size, particle.size * .74);
                }
                if (!surface.dataset.painted) surface.dataset.painted = "true";
            }
            if (progress === 1) finish();
            else frame = requestAnimationFrame(draw);
        }

        const dimensions = new ResizeObserver(resize);

        function stop() {
            finished = true;
            cancelAnimationFrame(frame);
            dimensions.disconnect();
            window.removeEventListener("hashchange", finish);
            window.removeEventListener("pagehide", finish);
            window.removeEventListener("keydown", onKeyDown);
        }

        function finish() {
            delete root.dataset.portfolioEntry;
            stop();
        }

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape" || event.key === "Tab") finish();
        }

        window.addEventListener("hashchange", finish);
        window.addEventListener("pagehide", finish);
        window.addEventListener("keydown", onKeyDown);
        void document.fonts.ready.then(() => {
            fontsReady = true;
            resize();
        });
        resize();
        dimensions.observe(surface);
        frame = requestAnimationFrame(draw);
        return stop;
    }, []);

    return (
        <div className="portfolio-entry">
            <canvas ref={canvas} aria-hidden="true"/>
            <span className="portfolio-entry-status" role="status">{label}</span>
        </div>
    );
}
