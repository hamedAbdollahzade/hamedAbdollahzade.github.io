"use client";
import "./motionIntro.css";
import {useEffect,useRef} from "react";

export const AB_INTRO_DURATION=3100;
export default function MotionIntro(){
    const ref=useRef<HTMLDivElement>(null);
    useEffect(()=>{
        const el=ref.current;if(!el)return;
        const media=matchMedia("(prefers-reduced-motion: reduce)");
        if(media.matches||location.hash||scrollY>0)return;
        const key="webino:ab-intro-v2";try{if(sessionStorage.getItem(key))return;}catch{/* Storage optional. */}
        el.dataset.active="true";
        const controller=new AbortController();let timer=0,finished=false;
        function done(natural=false){if(finished)return;finished=true;delete el!.dataset.active;try{sessionStorage.setItem(key,"1");}catch{/* Storage optional. */}window.clearTimeout(timer);controller.abort();if(natural)window.dispatchEvent(new Event("webino:ab-intro-complete"));}
        const skip=()=>done(false);
        for(const name of ["pointerdown","keydown","scroll"])window.addEventListener(name,skip,{once:true,signal:controller.signal});
        const motionChanged=()=>{if(media.matches)done(false);};media.addEventListener("change",motionChanged);
        timer=window.setTimeout(()=>done(true),AB_INTRO_DURATION);
        return()=>{window.clearTimeout(timer);controller.abort();media.removeEventListener("change",motionChanged);delete el.dataset.active;};
    },[]);
    return <div ref={ref} className="ab-boot" aria-hidden="true">
        <svg className="ab-boot-eyes" viewBox="0 0 1000 260" role="presentation">
            <defs><linearGradient id="ab-eye-light" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b8ffff"/><stop offset=".38" stopColor="#4ef2ff"/><stop offset="1" stopColor="#00d7ed"/></linearGradient><filter id="ab-eye-glow" x="-45%" y="-120%" width="190%" height="340%"><feGaussianBlur stdDeviation="14"/></filter></defs>
            <g className="ab-boot-eye"><path className="ab-eye-halo" d="M95 92 C156 98 230 114 306 140 Q343 152 365 182 C283 178 203 164 150 139 Q114 123 95 92Z"/><path className="ab-eye-core" d="M95 92 C156 98 230 114 306 140 Q343 152 365 182 C283 178 203 164 150 139 Q114 123 95 92Z"/></g>
            <g transform="translate(1000 0) scale(-1 1)"><g className="ab-boot-eye"><path className="ab-eye-halo" d="M95 92 C156 98 230 114 306 140 Q343 152 365 182 C283 178 203 164 150 139 Q114 123 95 92Z"/><path className="ab-eye-core" d="M95 92 C156 98 230 114 306 140 Q343 152 365 182 C283 178 203 164 150 139 Q114 123 95 92Z"/></g></g>
        </svg>
    </div>;
}
