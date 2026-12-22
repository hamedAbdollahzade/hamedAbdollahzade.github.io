"use client";
import "./motionIntro.css";
import {useEffect,useRef} from "react";

export default function MotionIntro(){
    const ref=useRef<HTMLDivElement>(null);
    useEffect(()=>{
        const el=ref.current;if(!el)return;
        const media=matchMedia("(prefers-reduced-motion: reduce)");
        if(media.matches||location.hash||scrollY>0)return;
        const key="webino:ab-intro-v1";try{if(sessionStorage.getItem(key))return;}catch{/* Storage optional. */}
        el.dataset.active="true";
        const controller=new AbortController();let timer=0;
        function done(){delete el!.dataset.active;try{sessionStorage.setItem(key,"1");}catch{/* Storage optional. */}window.clearTimeout(timer);controller.abort();}
        for(const name of ["pointerdown","keydown","scroll"])window.addEventListener(name,done,{once:true,signal:controller.signal});
        const motionChanged=()=>{if(media.matches)done();};media.addEventListener("change",motionChanged);
        timer=window.setTimeout(done,2100);
        return()=>{window.clearTimeout(timer);controller.abort();media.removeEventListener("change",motionChanged);delete el.dataset.active;};
    },[]);
    return <div ref={ref} className="ab-boot" aria-hidden="true"><div className="ab-boot-unit"><span className="ab-boot-eyes"><i/><i/></span><strong>webino<span>.</span></strong><small>HAMED AB / SYSTEM READY</small><span className="ab-boot-progress"/></div></div>;
}
