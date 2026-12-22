"use client";

import {useEffect,useRef,useState} from "react";
import type {Locale} from "@/lib/locale";
import {PROJECT_REQUEST_ID} from "@/lib/locale";
import type {AbMotion,mountAbScene} from "./animations/abScene";

const ART="/assets/images/ab/ab-hero.webp";
export default function AbRobotStage({locale}:{locale:Locale}) {
    const fa=locale==="fa";
    const root=useRef<HTMLDivElement>(null), canvas=useRef<HTMLDivElement>(null);
    const runtime=useRef<Awaited<ReturnType<typeof mountAbScene>>|null>(null);
    const motion=useRef<AbMotion>({x:0,y:0,engaged:false,paused:false});
    const [paused,setPaused]=useState(false),[reduced,setReduced]=useState(false);
    const manualPause=useRef(false);
    useEffect(()=>{
        const el=root.current,host=canvas.current;if(!el||!host)return;
        const media=matchMedia("(prefers-reduced-motion: reduce)"),desktop=matchMedia("(pointer:fine) and (min-width: 860px)");
        let cancelled=false,loading=false;
        function load(){
            if(cancelled||loading||runtime.current||media.matches||!desktop.matches||!el||!host)return;
            loading=true;
            void import("./animations/abScene").then(({mountAbScene})=>mountAbScene(host,()=>motion.current,ART)).then(scene=>{if(cancelled||media.matches||!desktop.matches)scene.dispose();else runtime.current=scene;}).catch(()=>{/* Original art remains visible if WebGL is unavailable. */}).finally(()=>{loading=false;});
        }
        function configure(){setReduced(media.matches);motion.current.paused=media.matches||manualPause.current;if(media.matches||!desktop.matches){runtime.current?.dispose();runtime.current=null;}else load();}
        function move(e:PointerEvent){if(motion.current.paused||!desktop.matches||!el)return;const b=el.getBoundingClientRect();motion.current.x=Math.max(-1,Math.min(1,(e.clientX-b.left)/b.width*2-1));motion.current.y=Math.max(-1,Math.min(1,(e.clientY-b.top)/b.height*2-1));el.style.setProperty("--look-x",String(motion.current.x));el.style.setProperty("--look-y",String(motion.current.y));runtime.current?.wake();}
        function reset(){motion.current.x=motion.current.y=0;el?.style.setProperty("--look-x","0");el?.style.setProperty("--look-y","0");runtime.current?.wake();}
        const section=el.closest(".ab-hero")??el;
        section.addEventListener("pointermove",move as EventListener,{passive:true});section.addEventListener("pointerleave",reset);
        media.addEventListener("change",configure);desktop.addEventListener("change",configure);
        configure();
        return()=>{cancelled=true;section.removeEventListener("pointermove",move as EventListener);section.removeEventListener("pointerleave",reset);media.removeEventListener("change",configure);desktop.removeEventListener("change",configure);runtime.current?.dispose();runtime.current=null;};
    // The pause button updates the mutable animation state without remounting WebGL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    },[]);
    useEffect(()=>{manualPause.current=paused;motion.current.paused=paused||reduced;if(paused||reduced){motion.current.x=motion.current.y=0;root.current?.style.setProperty("--look-x","0");root.current?.style.setProperty("--look-y","0");}runtime.current?.wake();},[paused,reduced]);
    function engage(value:boolean){motion.current.engaged=value;runtime.current?.wake();root.current?.toggleAttribute("data-engaged",value);}
    return <div ref={root} className="ab-stage" data-paused={paused||reduced?"true":undefined}>
        <div className="ab-stage-orbit" aria-hidden="true"/>
        <div className="ab-art" aria-hidden="true">
            <img className="ab-art-fallback" src={ART} width={1536} height={1024} fetchPriority="high" alt=""/>
            <div className="ab-webgl" ref={canvas}/>
        </div>
        <a className="ab-palm" href={`#${PROJECT_REQUEST_ID}`} aria-label={fa?"شروع پروژه با وبینو":"Start a project with Webino"} onPointerEnter={()=>engage(true)} onPointerLeave={()=>engage(false)} onFocus={()=>engage(true)} onBlur={()=>engage(false)}>
            <span className="ab-palm-dot" aria-hidden="true"/><span className="ab-palm-label">{fa?"شروع ارتباط":"CONNECT"}</span>
        </a>
        {!reduced&&<button className="ab-motion-toggle" type="button" aria-pressed={paused} onClick={()=>setPaused(v=>!v)}>{paused?(fa?"فعال‌کردن حرکت":"Play motion"):(fa?"توقف حرکت":"Pause motion")}</button>}
    </div>;
}
