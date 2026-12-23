"use client";
import {TILE_VIEWPORT} from "@/lib/tileMenu";

import {useEffect, useRef, type RefObject} from "react";
import "./motionIntro.css";

export function WebinoEyes() {
    return <>
        <span className="ab-builder-eye"><i/></span>
        <span className="ab-builder-eye"><i/></span>
    </>;
}

type Props = {stage: RefObject<HTMLDivElement|null>; fa: boolean};

export default function MotionIntro({stage, fa}: Props) {
    const ref = useRef<HTMLDialogElement>(null);
    useEffect(() => {
        const dialog = ref.current;
        const robot = stage.current;
        const media = matchMedia("(prefers-reduced-motion: reduce)");
        const key = "webino:intro:eyes";
        delete document.documentElement.dataset.waking;
        if (matchMedia(TILE_VIEWPORT).matches || !dialog?.showModal || !robot || media.matches || location.hash || scrollY > 0) return;
        try { if (sessionStorage.getItem(key)) return; } catch { /* Storage is optional. */ }

        const events = new AbortController();
        const options = {signal:events.signal};
        const animations:Animation[]=[];
        const finish = () => {
            events.abort();
            delete dialog.dataset.waiting;
            animations.forEach(animation=>animation.cancel());
            dialog.close();
        };

        dialog.showModal();
        dialog.querySelector("button")!.addEventListener("click",finish,options);
        dialog.addEventListener("cancel",finish,options);
        media.addEventListener("change",finish,options);
        const pageLoaded = document.readyState === "complete"
            ? Promise.resolve()
            : new Promise<void>(resolve => window.addEventListener("load", () => resolve(), {...options, once:true}));

        // The first two blinks play while the browser loads the page.
        const firstBlinks = Promise.allSettled(
            dialog.getAnimations({subtree:true}).map(animation => animation.finished)
        );
        const revealWhenReady = async () => {
            await firstBlinks;
            if (events.signal.aborted) return;
            dialog.dataset.waiting = "";
            await pageLoaded;
            if (events.signal.aborted) return;

            // Hidden lazy images can stay deferred indefinitely. Decode only visible artwork.
            const images = Array.from(document.images).filter(image => {
                const rect = image.getBoundingClientRect();
                return rect.width && rect.height && rect.bottom > 0 && rect.top < innerHeight &&
                    rect.right > 0 && rect.left < innerWidth;
            });
            await Promise.allSettled([document.fonts.ready, ...images.map(image => image.decode())]);
            if (events.signal.aborted) return;
            delete dialog.dataset.waiting;

            // Measure after layout settles, including any rotation during loading.
            const targets=robot.querySelectorAll<HTMLElement>(".ab-builder-eye");
            const eyes=dialog.querySelectorAll<HTMLElement>(".ab-builder-eye");
            const duration=600;
            eyes.forEach((eye,index)=>{
                const from=eye.getBoundingClientRect();
                const to=targets[index].getBoundingClientRect();
                const dx=to.left+to.width/2-from.left-from.width/2;
                const dy=to.top+to.height/2-from.top-from.height/2;
                animations.push(eye.animate([
                    {transform:"none"},
                    {transform:`translate(${dx}px,${dy}px) scale(${to.width/from.width},${to.height/from.height})`}
                ],{duration,easing:"cubic-bezier(.58,0,.17,1)",fill:"forwards"}));
            });
            const reveal=dialog.animate([{opacity:1,offset:0},{opacity:1,offset:.55},{opacity:0}],{duration,fill:"forwards"});
            animations.push(reveal);
            reveal.onfinish=finish;
        }
        void revealWhenReady();
        queueMicrotask(()=>{
            if(!events.signal.aborted) {
                try { sessionStorage.setItem(key,"1"); } catch { /* Storage is optional. */ }
            }
        });
        return finish;
    },[stage]);

    return <dialog ref={ref} className="ab-boot" aria-label={fa?"وبینو در حال بیدار شدن است":"Webino is waking up"}>
        <div className="ab-boot-eyes" aria-hidden="true"><WebinoEyes/></div>
        <button type="button">{fa?"رد کردن":"Skip"}</button>
    </dialog>;
}
