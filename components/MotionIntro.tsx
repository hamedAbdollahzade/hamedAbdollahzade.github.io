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
        <div className="ab-boot-glass"/>
        <div className="ab-boot-closeup" aria-hidden="true">
            <div className="ab-boot-photo-frame">
                <img src="/assets/images/ab/ab-hero.webp" width={1536} height={1024} alt="" fetchPriority="high"/>
                <svg className="ab-boot-eyelids" viewBox="0 0 1536 1024" preserveAspectRatio="none" role="presentation">
                    <defs><filter id="ab-lid-soft" x="-45%" y="-50%" width="190%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>
                    <g className="ab-boot-eye-lid" filter="url(#ab-lid-soft)"><ellipse cx="659" cy="324" rx="48" ry="23" fill="#070e14"/><ellipse cx="839" cy="323" rx="48" ry="23" fill="#070e14"/></g>
                </svg>
            </div>
        </div>
        <div className="ab-boot-unit"><span className="ab-boot-code">AB / 01 <i/> ONLINE</span><strong>webino<span>.</span></strong><small>HAMED AB / SYSTEM READY</small><span className="ab-boot-progress"/></div>
    </div>;
}
