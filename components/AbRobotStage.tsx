"use client";

import {useCallback,useEffect,useRef,useState} from "react";
import type {Locale} from "@/lib/locale";
import type {AbMotion,mountAbScene} from "./animations/abScene";
import AbGlassImpact from "./AbGlassImpact";

const ART="/assets/images/ab/ab-hero.webp";
export default function AbRobotStage({locale}:{locale:Locale}) {
    const fa=locale==="fa";
    const root=useRef<HTMLDivElement>(null), canvas=useRef<HTMLDivElement>(null);
    const runtime=useRef<Awaited<ReturnType<typeof mountAbScene>>|null>(null);
    const motion=useRef<AbMotion>({x:0,y:0,engaged:false,paused:false});
    const [paused,setPaused]=useState(false),[reduced,setReduced]=useState(false),[impact,setImpact]=useState(0),[tracking,setTracking]=useState(false);
    const manualPause=useRef(false),impactTimer=useRef(0),trackTimer=useRef(0);
    const playImpact=useCallback(()=>{
        if(matchMedia("(prefers-reduced-motion: reduce)").matches||manualPause.current)return;
        motion.current.impactAt=performance.now();runtime.current?.wake();setImpact(n=>n+1);root.current?.setAttribute("data-impact","true");
        window.clearTimeout(impactTimer.current);impactTimer.current=window.setTimeout(()=>{root.current?.removeAttribute("data-impact");setImpact(0);},2550);
    },[]);
    useEffect(()=>{
        const el=root.current,host=canvas.current;if(!el||!host)return;
        const media=matchMedia("(prefers-reduced-motion: reduce)"),desktop=matchMedia("(pointer:fine) and (min-width: 860px)");
        let cancelled=false,loading=false,loadTimer=0;
        function load(){if(cancelled||loading||runtime.current||media.matches||!desktop.matches||!host)return;loading=true;void import("./animations/abScene").then(({mountAbScene})=>mountAbScene(host,()=>motion.current,ART)).then(scene=>{if(cancelled||media.matches||!desktop.matches)scene.dispose();else runtime.current=scene;}).catch(()=>{/* Original art remains visible if WebGL is unavailable. */}).finally(()=>{loading=false;});}
        function configure(){setReduced(media.matches);motion.current.paused=media.matches||manualPause.current;if(media.matches||!desktop.matches){runtime.current?.dispose();runtime.current=null;}else load();}
        function move(e:PointerEvent){if(motion.current.paused||!desktop.matches||!el)return;const b=el.getBoundingClientRect();motion.current.x=Math.max(-1,Math.min(1,(e.clientX-b.left)/b.width*2-1));motion.current.y=Math.max(-1,Math.min(1,(e.clientY-b.top)/b.height*2-1));el.style.setProperty("--look-x",String(motion.current.x));el.style.setProperty("--look-y",String(motion.current.y));setTracking(true);window.clearTimeout(trackTimer.current);trackTimer.current=window.setTimeout(()=>setTracking(false),800);runtime.current?.wake();}
        function reset(){motion.current.x=motion.current.y=0;el?.style.setProperty("--look-x","0");el?.style.setProperty("--look-y","0");setTracking(false);runtime.current?.wake();}
        const section=el.closest(".ab-hero")??el;
        section.addEventListener("pointermove",move as EventListener,{passive:true});section.addEventListener("pointerleave",reset);
        media.addEventListener("change",configure);desktop.addEventListener("change",configure);window.addEventListener("webino:ab-intro-complete",playImpact);
        setReduced(media.matches);motion.current.paused=media.matches||manualPause.current;
        let first=false;try{first=!sessionStorage.getItem("webino:ab-intro-v2")&&!location.hash&&!media.matches;}catch{/* Storage optional. */}
        const finishLoad=()=>load();window.addEventListener("webino:ab-intro-complete",finishLoad,{once:true});
        if(first)loadTimer=window.setTimeout(finishLoad,3250);else load();
        return()=>{cancelled=true;section.removeEventListener("pointermove",move as EventListener);section.removeEventListener("pointerleave",reset);media.removeEventListener("change",configure);desktop.removeEventListener("change",configure);window.removeEventListener("webino:ab-intro-complete",playImpact);window.removeEventListener("webino:ab-intro-complete",finishLoad);window.clearTimeout(loadTimer);window.clearTimeout(impactTimer.current);window.clearTimeout(trackTimer.current);runtime.current?.dispose();runtime.current=null;};
    },[playImpact]);
    useEffect(()=>{manualPause.current=paused;motion.current.paused=paused||reduced;if(paused||reduced){motion.current.x=motion.current.y=0;root.current?.style.setProperty("--look-x","0");root.current?.style.setProperty("--look-y","0");root.current?.removeAttribute("data-impact");setImpact(0);}runtime.current?.wake();},[paused,reduced]);
    function engage(value:boolean){motion.current.engaged=value;runtime.current?.wake();root.current?.toggleAttribute("data-engaged",value);}
    return <div ref={root} className="ab-stage" data-paused={paused||reduced?"true":undefined}>
        <div className="ab-stage-orbit" aria-hidden="true"/><div className="ab-ambient-light" aria-hidden="true"/>
        <div className="ab-art" aria-hidden="true">
            <img className="ab-art-fallback" src={ART} width={1536} height={1024} fetchPriority="high" alt=""/>
            <div className="ab-webgl" ref={canvas}/>
        </div>
        <div key={impact} className="ab-glass-layer">{impact!==0&&<AbGlassImpact/>}</div>
        {!reduced&&<button className="ab-palm" type="button" aria-label={fa?"اجرای ضربه دست AB به شیشه":"Replay AB’s glass impact"} disabled={paused} onClick={playImpact} onPointerEnter={()=>engage(true)} onPointerLeave={()=>engage(false)} onFocus={()=>engage(true)} onBlur={()=>engage(false)}>
            <span className="ab-palm-dot" aria-hidden="true"/><span className="ab-palm-label">{fa?"لمس شیشه":"TOUCH GLASS"}</span>
        </button>}
        <div className="ab-tracking" aria-hidden="true" data-tracking={tracking?"true":undefined}><i/>{impact?"GLASS CONTACT":tracking?"POINTER TRACKING":"AB / STANDBY"}</div>
        {!reduced&&<button className="ab-motion-toggle" type="button" aria-pressed={paused} onClick={()=>setPaused(v=>!v)}>{paused?(fa?"فعال‌کردن حرکت":"Play motion"):(fa?"توقف حرکت":"Pause motion")}</button>}
    </div>;
}
