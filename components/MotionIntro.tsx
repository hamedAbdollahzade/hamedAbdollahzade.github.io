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
        <svg className="ab-boot-visor" viewBox="0 0 1400 600" role="presentation" preserveAspectRatio="xMidYMid meet">
            <defs><linearGradient id="ab-iris" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#defeff"/><stop offset="40%" stopColor="#64faff"/><stop offset="100%" stopColor="#078da8"/></linearGradient><filter id="ab-eye-bloom" x="-70%" y="-140%" width="240%" height="380%"><feGaussianBlur stdDeviation="17"/></filter><linearGradient id="ab-visor-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#143849" stopOpacity=".42"/><stop offset="1" stopColor="#03090f" stopOpacity=".92"/></linearGradient></defs>
            <path d="M15 140 Q700 -100 1385 140 L1300 470 Q700 690 100 470 Z" fill="url(#ab-visor-fill)" stroke="#55bece" strokeOpacity=".13" strokeWidth="2"/>
            <g className="ab-boot-eye ab-boot-left" style={{transformOrigin:"375px 300px"}}>
                <path d="M108 243 Q210 205 560 280 Q615 293 635 326 Q478 347 303 330 Q171 307 108 243Z" fill="#21dffc" filter="url(#ab-eye-bloom)" opacity=".8"/>
                <path d="M108 243 Q210 205 560 280 Q615 293 635 326 Q478 347 303 330 Q171 307 108 243Z" fill="url(#ab-iris)"/>
                <path d="M108 243 Q210 205 560 280" fill="none" stroke="#f1ffff" strokeOpacity=".8" strokeWidth="3"/>
            </g>
            <g transform="translate(1400 0) scale(-1 1)"><g className="ab-boot-eye ab-boot-right" style={{transformOrigin:"375px 300px"}}>
                <path d="M108 243 Q210 205 560 280 Q615 293 635 326 Q478 347 303 330 Q171 307 108 243Z" fill="#21dffc" filter="url(#ab-eye-bloom)" opacity=".8"/>
                <path d="M108 243 Q210 205 560 280 Q615 293 635 326 Q478 347 303 330 Q171 307 108 243Z" fill="url(#ab-iris)"/>
                <path d="M108 243 Q210 205 560 280" fill="none" stroke="#f1ffff" strokeOpacity=".8" strokeWidth="3"/>
            </g></g>
        </svg>
        <div className="ab-boot-unit"><span className="ab-boot-code">AB / 01 <i/> ONLINE</span><strong>webino<span>.</span></strong><small>HAMED AB / SYSTEM READY</small><span className="ab-boot-progress"/></div>
    </div>;
}
