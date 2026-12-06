"use client";

import {useEffect, useRef} from "react";
import "./portfolio-entry.css";

const PALETTE = {
    light: ["#126550", "#397967", "#527f8d", "#1b5363"],
    dark: ["#9be3cb", "#c5eadd", "#f0eee7", "#91aed3"],
};

function makeParticles(bounds: DOMRect) {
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
    const fontFamily = getComputedStyle(document.body).fontFamily;
    context.font = `750 ${Math.min(width * .15, height * .18, 126)}px ${fontFamily}`;
    context.direction = "ltr";
    context.fillStyle = "#fff";
    context.fillText("Webino-Dev", width / 2, height * .48, width * .82);

    const data = context.getImageData(0, 0, mask.width, mask.height).data;
    const palette = PALETTE[document.documentElement.dataset.theme === "dark" ? "dark" : "light"];
    let seed = 194;
    function random() {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
    }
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
                colour: palette[Math.floor(random() * palette.length)],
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
            particles = makeParticles(bounds);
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
            const limit = fontsReady ? 1 : .79;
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
