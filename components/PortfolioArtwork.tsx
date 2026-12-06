"use client";

import {useEffect, useRef} from "react";
import {preload} from "react-dom";

export const PORTRAIT_SIZE = 460;
export const PORTRAIT_OUTLINE = "M 20 412 Q 36 364 64 339 L 143 300 Q 165 287 168 261 L 155 224 Q 136 220 132 185 L 129 157 Q 122 131 131 104 L 135 64 Q 143 25 177 18 Q 207 4 248 12 Q 301 17 314 62 L 317 115 Q 329 119 322 145 L 319 172 Q 314 208 293 241 Q 291 260 316 271 L 405 309 Q 431 319 452 356 L 460 460 L 0 460 Z";
const COLOURS = ["#d9ece7", "#b6dfcf", "#a9b5df", "#e7d4be", "#a2b8c5", "#e8ead9"];

export function seededRandom(seed: number) {
    return () => {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
    };
}

function loadImage(src: string) {
    return new Promise<HTMLImageElement | null>(resolve => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = src;
    });
}

function thumbnail(source: HTMLImageElement | null) {
    if (!source) return null;
    const frame = document.createElement("canvas");
    frame.width = 32;
    frame.height = 23;
    const context = frame.getContext("2d");
    if (!context) return null;
    const scale = Math.max(frame.width / source.naturalWidth, frame.height / source.naturalHeight);
    const width = source.naturalWidth * scale;
    const height = source.naturalHeight * scale;
    context.drawImage(source, (frame.width - width) / 2, (frame.height - height) / 2, width, height);
    return frame;
}

function paintPortrait(canvas: HTMLCanvasElement, portrait: HTMLImageElement, thumbnails: (HTMLCanvasElement | null)[]) {
    const sample = document.createElement("canvas");
    sample.width = sample.height = PORTRAIT_SIZE;
    const pixels = sample.getContext("2d");
    const context = canvas.getContext("2d");
    if (!pixels || !context) return;

    pixels.clip(new Path2D(PORTRAIT_OUTLINE));
    pixels.drawImage(portrait, 0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
    const {data} = pixels.getImageData(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE);
    const random = seededRandom(337);
    const step = 3.8;
    const scale = canvas.width / PORTRAIT_SIZE;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.save();
    context.scale(scale, scale);

    for (let y = 8; y < PORTRAIT_SIZE; y += step) {
        for (let x = 0; x < PORTRAIT_SIZE; x += step) {
            const offset = (Math.floor(y) * PORTRAIT_SIZE + Math.floor(x)) * 4;
            if (data[offset + 3] < 160) continue;
            const luminance = (data[offset] * .26 + data[offset + 1] * .58 + data[offset + 2] * .16) / 255;
            const light = Math.max(0, Math.min(1, (luminance - .085) * 1.65));
            const variation = random();
            if (light < .09 && variation > light * 5 + .12) continue;
            const size = .32 + Math.pow(light, .82) * 2.8 * (.64 + variation * .36);
            const fade = Math.min(1, (PORTRAIT_SIZE - y) / 50) * Math.min(1, (x + 5) / 38, (PORTRAIT_SIZE - x + 5) / 38);
            context.globalAlpha = (.18 + light * .78) * fade;
            context.fillStyle = COLOURS[Math.floor(random() * COLOURS.length)];
            const tile = thumbnails[Math.floor(random() * thumbnails.length)];
            if (tile && light > .34 && variation > .36) {
                context.fillRect(x, y, size, size * .72);
                context.drawImage(tile, x, y, size, size * .72);
            } else {
                context.fillRect(x, y, size, size * .74);
            }
        }
    }
    context.restore();
    canvas.dataset.ready = "true";
}

function makeField() {
    const random = seededRandom(488);
    return Array.from({length: 740}, (_, index) => {
        const spread = random();
        const angle = random() * Math.PI * 2;
        return {
            x: Math.cos(angle) * (.075 + Math.pow(spread, 1.45) * .66),
            y: Math.sin(angle) * (.15 + Math.pow(spread, 1.35) * .57),
            depth: random(),
            phase: random() * Math.PI * 2,
            brightness: .25 + random() * .75,
            size: .55 + Math.pow(random(), 3) * 2.2,
            colour: COLOURS[index % COLOURS.length],
        };
    });
}

export default function PortfolioArtwork({portrait, images, gallery, index}: {
    portrait: string;
    images: string[];
    gallery: boolean;
    index: number;
}) {
    preload(portrait, {as: "image", fetchPriority: "high"});
    const field = useRef<HTMLCanvasElement>(null);
    const mosaic = useRef<HTMLCanvasElement>(null);
    const state = useRef({gallery, index});
    const redraw = useRef<() => void>(undefined);

    useEffect(() => {
        state.current = {gallery, index};
        redraw.current?.();
    }, [gallery, index]);

    useEffect(() => {
        const sky = field.current;
        const face = mosaic.current;
        if (!sky || !face) return;
        const context = sky.getContext("2d");
        if (!context) { face.dataset.settled = "true"; return; }

        const particles = makeField();
        const preferences = matchMedia("(prefers-reduced-motion: reduce)");
        const parent = sky.parentElement!;
        let thumbnails: (HTMLCanvasElement | null)[] = [];
        let width = 0;
        let height = 0;
        let frame = 0;
        let visible = true;
        let ready = false;
        let cancelled = false;
        let lastPaint = 0;
        let depth = 0;
        let openness = 0;
        let phaseTime = 0;

        function paint(now: number) {
            if (!sky || !context) return;
            const motion = !preferences.matches;
            const {gallery: isGallery, index: current} = state.current;
            const target = isGallery ? 1 : 0;
            openness = motion ? openness + (target - openness) * .115 : target;
            depth = motion ? depth + (current * .18 - depth) * .1 : current * .18;
            phaseTime += motion ? .025 : 0;
            context.clearRect(0, 0, width, height);
            const proportion = Math.min(1.2, Math.max(.68, width / 1400));
            for (const [i, particle] of particles.entries()) {
                const relative = (particle.depth + depth) % 1;
                const perspective = .45 + relative * 1.55;
                const spread = .77 + openness * (perspective - .48);
                const flutter = Math.sin(phaseTime + particle.phase);
                const x = width * (.5 + particle.x * spread) + flutter * (1 + openness * 5);
                const y = height * (.47 + particle.y * spread) + Math.cos(phaseTime + particle.phase) * (1 + openness * 8);
                const size = particle.size * proportion * (1 + openness * perspective * 2.35);
                if (x + size < 0 || x > width || y + size < 0 || y > height) continue;
                context.globalAlpha = particle.brightness * (.33 + openness * .62) * (1 - relative * .3);
                const tile = thumbnails[i % thumbnails.length];
                if (tile && size > 1.65) context.drawImage(tile, x, y, size * 1.5, size);
                else {
                    context.fillStyle = particle.colour;
                    context.fillRect(x, y, size, size * .7);
                }
            }
            context.globalAlpha = 1;
            lastPaint = now;
        }

        function tick(now: number) {
            frame = 0;
            if (!visible || document.hidden || cancelled) return;
            if (now - lastPaint > 32) paint(now);
            if (!preferences.matches) frame = requestAnimationFrame(tick);
        }

        function update() {
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
            if (!visible || document.hidden) return;
            paint(performance.now());
            if (!preferences.matches) frame = requestAnimationFrame(tick);
        }

        function resize() {
            if (!sky || !context) return;
            const bounds = sky.getBoundingClientRect();
            const ratio = Math.min(devicePixelRatio || 1, 1.5);
            width = bounds.width;
            height = bounds.height;
            sky.width = Math.round(width * ratio);
            sky.height = Math.round(height * ratio);
            context.setTransform(ratio, 0, 0, ratio, 0, 0);
            update();
        }

        const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
        const dimensions = new ResizeObserver(resize);
        intersection.observe(parent);
        dimensions.observe(sky);
        redraw.current = () => { if (preferences.matches) update(); };
        preferences.addEventListener("change", update);
        document.addEventListener("visibilitychange", update);
        resize();

        const source = loadImage(portrait);
        void source.then(original => {
            if (cancelled) return;
            if (original && !ready) paintPortrait(face, original, thumbnails);
            face.dataset.settled = "true";
        });
        void Promise.all([source, Promise.all(images.map(loadImage))]).then(([original, projects]) => {
            if (cancelled) return;
            ready = true;
            thumbnails = projects.map(thumbnail);
            if (original) paintPortrait(face, original, thumbnails);
            if (preferences.matches) update();
        });

        return () => {
            cancelled = true;
            cancelAnimationFrame(frame);
            intersection.disconnect();
            dimensions.disconnect();
            redraw.current = undefined;
            preferences.removeEventListener("change", update);
            document.removeEventListener("visibilitychange", update);
        };
    }, [images, portrait]);

    return (
        <div className="portfolio-art" aria-hidden="true">
            <canvas className="portfolio-field" ref={field}/>
            <div className="portfolio-orbits"/>
            <canvas className="portfolio-portrait" ref={mosaic} width={920} height={920}/>
        </div>
    );
}
