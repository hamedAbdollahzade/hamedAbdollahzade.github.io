"use client";
import {useEffect, useRef, type RefObject} from "react";
import type {AbMotion} from "./animations/abScene";
import "./motionIntro.css";

type Props = {stage: RefObject<HTMLDivElement|null>; motion: RefObject<AbMotion>; fa: boolean};

export default function MotionIntro({stage, motion, fa}: Props) {
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const dialog = ref.current;
        const robot = stage.current;
        const media = matchMedia("(prefers-reduced-motion: reduce)");
        if (!dialog?.showModal || !robot || media.matches) return;
        if (location.hash || scrollY > 0) return;
        const seenKey = "webino:intro:v2";
        try { if (sessionStorage.getItem(seenKey)) return; } catch { /* Storage is optional. */ }
        const canvas = dialog.querySelector("canvas")!;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const progress = dialog.querySelector("progress")!;
        progress.value = 0;
        const head = robot.querySelector<HTMLElement>(".ab-fallback-head")!;
        const webgl = robot.querySelector(".ab-webgl")!;
        const restoreY = window.scrollY;
        if (restoreY) window.scrollTo({top:0,behavior:"instant"});
        const targets = Array.from(document.querySelectorAll<HTMLElement>(
            ".site-dock-item, .ab-hero nav a, .ab-actions a, .ab-bottom a, .ab-palm, .ab-motion-toggle"
        )).filter(node => {
            const b = node.getBoundingClientRect();
            return b.width && b.height && b.top < innerHeight && b.bottom > 0 &&
                b.left < innerWidth && b.right > 0 && getComputedStyle(node).visibility === "visible";
        });
        if (!targets.length) {
            if (restoreY) window.scrollTo({top:restoreY,behavior:"instant"});
            return;
        }

        let frame = 0, timer = 0, stopped = false;
        const events = new AbortController();
        const finish = () => {
            if (stopped) return;
            stopped = true;
            events.abort();
            cancelAnimationFrame(frame);
            clearTimeout(timer);
            targets.forEach(node => node.style.removeProperty("--ab-cut"));
            delete dialog.dataset.active;
            dialog.close();
            motion.current.aiming = false;
            motion.current.x = motion.current.y = 0;
            robot.style.setProperty("--look-x","0");
            robot.style.setProperty("--look-y","0");
            if (restoreY) window.scrollTo({top:restoreY,behavior:"instant"});
        };
        const wake = dialog.querySelector<HTMLElement>(".ab-wake")!;
        wake.hidden = false;
        wake.style.opacity = "1";
        dialog.showModal();
        dialog.dataset.active = "true";
        const options = {signal: events.signal};
        wake.addEventListener("click",finish,options);
        dialog.querySelector("button")!.addEventListener("click",finish,options);
        dialog.addEventListener("cancel",finish,options);
        media.addEventListener("change",finish,options);
        window.addEventListener("orientationchange",finish,options);
        targets.forEach(node => node.style.setProperty("--ab-cut","100%"));

        const visor = wake.querySelector("svg")!;
        motion.current.aiming = true;
        const eyePositions = (r:DOMRect) => {
            const state = motion.current;
            return webgl.hasAttribute("data-ready") && state.eyes?.length === 2
                ? state.eyes.map(e=>({x:r.left+r.width*e.x,y:r.top+r.height*e.y}))
                : head.offsetWidth ? Array.from(head.children,eye=>eye.getBoundingClientRect())
                : [.428,.545].map(u=>({x:r.left+r.width*u,y:r.top+r.height*.316}));
        };
        const introMs = 1450;
        const start = performance.now() + introMs;
        // SVG eye centers are (230,137) and (770,137) in the 1000 × 260 viewBox.
        const align = (ms:number) => {
            const [left,right] = eyePositions(robot.getBoundingClientRect());
            const dx = right.x-left.x, dy = right.y-left.y;
            const t = Math.min(1,Math.max(0,(ms-820)/380));
            const ease = t*t*(3-2*t);
            const scale = Math.hypot(dx,dy)/(visor.clientWidth*.54);
            const x = (left.x+right.x-wake.clientWidth)/2;
            const y = (left.y+right.y-wake.clientHeight)/2;
            visor.style.transform = `translate(${x*ease}px,${y*ease}px) rotate(${Math.atan2(dy,dx)*ease}rad) scale(${1+(scale-1)*ease})`;
            wake.style.opacity = String(1-Math.max(0,Math.min(1,(ms-1200)/230)));
        };
        const duration = Math.min(2150, Math.max(1550, targets.length * 185));
        timer = window.setTimeout(finish, introMs + duration + 330);
        const draw = (now:number) => {
            if (now < start) {
                progress.value = Math.max(0, now-start+introMs)/(introMs+duration);
                align(now-start+introMs);
                frame = requestAnimationFrame(draw);
                return;
            }
            wake.hidden = true;
            if (canvas.width !== innerWidth) canvas.width = innerWidth;
            if (canvas.height !== innerHeight) canvas.height = innerHeight;
            ctx.clearRect(0,0,canvas.width,canvas.height);
            const elapsed = now - start;
            if (elapsed >= duration + 220) return finish();
            frame = requestAnimationFrame(draw);
            const fraction = Math.min(1, elapsed / duration);
            progress.value = (introMs + fraction * duration)/(introMs + duration);
            const index = fraction * targets.length;
            targets.forEach((node,i) => {
                if (i < Math.floor(index)) node.style.removeProperty("--ab-cut");
            });
            if (fraction === 1) return;
            const i = Math.floor(index);
            const target = targets[i];
            const phase = index - i;
            const travel = i > 0 ? .24 : 0;
            const p = Math.max(0, (phase - travel) / (1 - travel));
            target.style.setProperty("--ab-cut", (1-p)*100+"%");
            const b = target.getBoundingClientRect();
            const r = robot.getBoundingClientRect();
            let x = b.left + b.width*p, y = b.top + b.height/2;
            if (phase < travel) {
                const prev = targets[i-1].getBoundingClientRect();
                const t = phase / travel;
                const ease = t*t*(3-2*t);
                x += (prev.right - x)*(1-ease);
                y += (prev.top + prev.height/2 - y)*(1-ease);
            }
            const state = motion.current;
            state.aiming = true;
            state.x = Math.tanh((x-r.left-r.width*.48)/r.width*2);
            state.y = Math.tanh((y-r.top-r.height*.31)/r.height*2);
            robot.style.setProperty("--look-x",String(state.x));
            robot.style.setProperty("--look-y",String(state.y));
            const eyes = eyePositions(r);
            ctx.save();
            ctx.shadowColor = "#00edff";
            ctx.shadowBlur = 9;
            ctx.strokeStyle = "#74faff";
            ctx.globalAlpha = .68;
            ctx.beginPath();
            for (const eye of eyes) {
                ctx.moveTo(eye.x,eye.y);
                ctx.lineTo(x,y);
            }
            ctx.stroke();
            if (phase < travel) {
                ctx.restore();
                return;
            }
            ctx.globalAlpha = 1;
            ctx.strokeStyle = "#edffff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x,b.top);
            ctx.lineTo(x,b.bottom);
            for (let i=0;i<12;i++) {
                const a = i*2.4, d = (now*.08+i*7)%24;
                ctx.moveTo(x+Math.cos(a)*d,y+Math.sin(a)*d);
                ctx.lineTo(x+Math.cos(a)*(d+4),y+Math.sin(a)*(d+4));
            }
            ctx.stroke();
            ctx.restore();
        };
        frame = requestAnimationFrame(draw);
        // Avoid marking a session during React’s initial effect cleanup.
        queueMicrotask(() => {
            if (!stopped) {
                try { sessionStorage.setItem(seenKey, "1"); } catch { /* Storage is optional. */ }
            }
        });
        return finish;
    }, [stage,motion]);

    const label = fa ? "AB در حال ساخت دکمه‌ها" : "AB is building the controls";
    return <dialog ref={ref} className="ab-boot" aria-label={label}>
        <section className="ab-wake" aria-hidden="true">
            <svg className="ab-boot-eyes" viewBox="0 0 1000 260" role="presentation">
            <defs><linearGradient id="ab-eye-light" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b8ffff"/><stop offset=".38" stopColor="#4ef2ff"/><stop offset="1" stopColor="#00d7ed"/></linearGradient><filter id="ab-eye-glow" x="-45%" y="-120%" width="190%" height="340%"><feGaussianBlur stdDeviation="14"/></filter></defs>
            <g className="ab-boot-eye"><path className="ab-eye-halo" d="M95 92 C156 98 230 114 306 140 Q343 152 365 182 C283 178 203 164 150 139 Q114 123 95 92Z"/><path className="ab-eye-core" d="M95 92 C156 98 230 114 306 140 Q343 152 365 182 C283 178 203 164 150 139 Q114 123 95 92Z"/></g>
            <g transform="translate(1000 0) scale(-1 1)"><g className="ab-boot-eye"><path className="ab-eye-halo" d="M95 92 C156 98 230 114 306 140 Q343 152 365 182 C283 178 203 164 150 139 Q114 123 95 92Z"/><path className="ab-eye-core" d="M95 92 C156 98 230 114 306 140 Q343 152 365 182 C283 178 203 164 150 139 Q114 123 95 92Z"/></g></g>
        </svg>
        </section>
        <canvas aria-hidden="true"/>
        <div>
            <span>{label}</span>
            <progress max="1" aria-label={label}/>
            <button type="button">{fa ? "رد کردن" : "Skip"}</button>
        </div>
    </dialog>;
}
