import {useEffect, useRef, type RefObject} from "react";
import type {AbMotion} from "./animations/abScene";

type Point = {x:number; y:number};
const controls = "button:enabled, a[href], [role=button], summary";
const radius = 32;

function nearest(mouse: Point) {
    let best: HTMLElement | null = null;
    let distance = radius;
    const direct = document.elementFromPoint(mouse.x,mouse.y)?.closest<HTMLElement>(controls);
    if (direct) return direct;
    for (const item of document.querySelectorAll<HTMLElement>(controls)) {
        const b=item.getBoundingClientRect();
        if (!b.width || !b.height || b.bottom<0 || b.top>innerHeight) continue;
        const d=Math.hypot(Math.max(b.left-mouse.x,0,mouse.x-b.right),Math.max(b.top-mouse.y,0,mouse.y-b.bottom));
        if (d>=distance) continue;
        const center=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
        if (!center || !item.contains(center)) continue;
        distance=d;
        best=item;
    }
    return best;
}

export default function AbEyeLaser({stage,motion,disabled}:{
    stage: RefObject<HTMLDivElement|null>; motion: RefObject<AbMotion>; disabled:boolean;
}) {
    const overlay=useRef<SVGSVGElement>(null);
    useEffect(()=>{
        const svg=overlay.current, robot=stage.current;
        if(!svg||!robot||disabled) return;
        const desktop=matchMedia("(min-width:860px)");
        const paths=svg.querySelectorAll("path");
        const spot=svg.querySelector<SVGGElement>("[data-spot]")!;
        const textBlocks=robot.closest(".site-shell")!.querySelectorAll(".ab-copy h1, .ab-copy p, .ab-kicker");
        const shields=svg.querySelectorAll<SVGRectElement>("[data-shield]");
        const pulse=svg.querySelector("circle")!;
        const state=motion.current;
        const fallback=robot.querySelectorAll(".ab-fallback-head i");
        const webgl=robot.querySelector(".ab-webgl")!;
        let target:HTMLElement|null=null, mouse:Point|null=null;
        let frame=0, start=0, pressed=0;

        const clear=()=>{
            cancelAnimationFrame(frame);
            frame=0; target=null; mouse=null; pressed=0;
            state.aiming=false;
            svg.style.opacity="0";
        };
        const tick=(now:number)=>{
            frame=0;
            if(state.paused || !desktop.matches || document.querySelector("dialog[open],.chat-panel.is-open,.ab-boot[data-active=true]")) return clear();
            if(mouse) {
                const next=nearest(mouse);
                mouse=null;
                if(!next || next.closest(".ab-stage,[aria-disabled=true]")) return clear();
                if(next!==target) {
                    // Dim the beams behind the hero copy to preserve contrast.
                    textBlocks.forEach((node,i)=>{
                        const r=node.getBoundingClientRect();
                        const shield=shields[i];
                        if(!shield) return;
                        shield.setAttribute("x",String(r.left-4));
                        shield.setAttribute("y",String(r.top));
                        shield.setAttribute("width",String(r.width+8));
                        shield.setAttribute("height",String(r.height));
                    });
                    target=next;
                    start=now;
                    pressed=0;
                }
            }
            if(!target?.isConnected || target.matches(":disabled")) return clear();
            const b=target.getBoundingClientRect();
            if(!b.width || !b.height || b.height>145 || b.width>innerWidth*.85) return clear();

            // Use the same projected visor coordinates as the WebGL eye glows.
            const rect=robot.getBoundingClientRect();
            const eyes=webgl.hasAttribute("data-ready") && state.eyes?.length===2
                ? state.eyes.map(p=>({x:rect.left+p.x*rect.width,y:rect.top+p.y*rect.height}))
                : Array.from(fallback,node=>node.getBoundingClientRect());
            if(eyes.some(p=>p.y<0||p.y>innerHeight)) return clear();
            state.aiming=true;
            const [left,right]=eyes;
            // Keep the text readable by aiming just inside the button's rim.
            const dx=(left.x+right.x-b.left-b.right)/2;
            const dy=(left.y+right.y-b.top-b.bottom)/2;
            const distance=Math.max(1,Math.abs(dx)/Math.max(1,b.width/2-6),Math.abs(dy)/Math.max(1,b.height/2-6));
            const x=b.left+b.width/2+dx/distance, y=b.top+b.height/2+dy/distance;
            const progress=pressed?1:Math.min(1,(now-start)/135);
            const rays=eyes.map(p=>{
                const endX=p.x+(x-p.x)*progress, endY=p.y+(y-p.y)*progress;
                return `M${p.x} ${p.y}L${endX} ${endY}`;
            }).join("");
            paths.forEach(path=>path.setAttribute("d",rays));
            spot.setAttribute("transform",`translate(${x} ${y})`);
            spot.style.opacity=progress===1?"1":"0";
            const elapsed=now-(pressed||start+135);
            svg.toggleAttribute("data-flash",!!pressed && elapsed<150);
            pulse.setAttribute("r",String(4+Math.max(0,Math.min(elapsed,300))*.07));
            pulse.style.opacity=String(Math.max(0,1-elapsed/300));
            svg.style.opacity="1";
            if(now-start<1300 || elapsed<330) frame=requestAnimationFrame(tick);
        };
        function move(e:PointerEvent) {
            if(e.pointerType!=="mouse" || !desktop.matches || state.paused) return;
            mouse={x:e.clientX,y:e.clientY};
            if(!frame) frame=requestAnimationFrame(tick);
            if(target) start=Math.max(start,performance.now()-500);
        }
        function press(e:PointerEvent) {
            if(e.button!==0 || e.pointerType!=="mouse") return;
            if(target && e.target instanceof Element && target.contains(e.target)) {
                pressed=performance.now();
                if(!frame) frame=requestAnimationFrame(tick);
            } else clear();
        }
        window.addEventListener("pointermove",move,{passive:true});
        window.addEventListener("pointerdown",press,true);
        window.addEventListener("scroll",clear,true);
        window.addEventListener("resize",clear);
        window.addEventListener("blur",clear);
        document.documentElement.addEventListener("pointerleave",clear);
        return ()=>{
            clear();
            window.removeEventListener("pointermove",move);
            window.removeEventListener("pointerdown",press,true);
            window.removeEventListener("scroll",clear,true);
            window.removeEventListener("resize",clear);
            window.removeEventListener("blur",clear);
            document.documentElement.removeEventListener("pointerleave",clear);
        };
    },[disabled,motion,stage]);
    return <svg ref={overlay} className="ab-eye-laser" aria-hidden="true">
        <defs>
            <mask id="ab-laser-copy" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
                <rect width="100%" height="100%" fill="white"/>
                {[0,1,2].map(i=><rect data-shield="" key={i} fill="#222"/>)}
            </mask>
        </defs>
        <g mask="url(#ab-laser-copy)">
            <path stroke="#00ebff" strokeWidth="9" opacity=".12"/>
            <path stroke="#33faff" strokeWidth="3" opacity=".6"/>
            <path stroke="#deffff" strokeWidth="1.1"/>
        </g>
        <g data-spot="">
            <circle fill="none" stroke="#61faff" strokeWidth="1.5"/>
            <circle r="7" fill="#16faff" opacity=".4"/>
            <circle r="3" fill="white"/>
        </g>
    </svg>;
}
