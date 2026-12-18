"use client";

import {useEffect} from "react";

const controls = [
    "button", "a[href]", "summary", '[role="button"]', '[role="tab"]', '[role="switch"]',
    'input[type="submit"]', 'input[type="button"]', 'input[type="reset"]', 'input[type="image"]',
    'input[type="checkbox"]', 'input[type="radio"]',
].join(",");

// A brief mechanical tick with a softer, lower resonance.
function makeClick(context: AudioContext) {
    const rate = context.sampleRate;
    const buffer = context.createBuffer(1, Math.ceil(rate * .055), rate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
        const t = i / rate;
        const attack = (Math.random() - .5) * .32 * Math.exp(-t * 680);
        const body = .15 * Math.sin(2 * Math.PI * 920 * t) * Math.exp(-t * 170);
        const tail = .07 * Math.sin(2 * Math.PI * 490 * t) * Math.exp(-t * 115);
        samples[i] = (attack + body + tail) * Math.min(1, t * 4000);
    }
    return buffer;
}

export default function ClickSound() {
    useEffect(() => {
        let context: AudioContext | undefined;
        let buffer: AudioBuffer | undefined;

        async function play(event: MouseEvent) {
            if (!event.isTrusted || !(event.target instanceof Element)) return;
            const control = event.target.closest(controls);
            if (!control || control.closest(':disabled, [aria-disabled="true"], [inert]')) return;
            try {
                context ??= new AudioContext({latencyHint: "interactive"});
                if (context.state !== "running") await context.resume();
                buffer ??= makeClick(context);
                const sound = context.createBufferSource();
                sound.buffer = buffer;
                sound.connect(context.destination);
                sound.start();
            } catch {
                // Audio may be blocked by browser policy. Navigation stays unaffected.
            }
        }

        document.addEventListener("click", play, true);
        return () => {
            document.removeEventListener("click", play, true);
            void context?.close().catch(() => {});
        };
    }, []);
    return null;
}
