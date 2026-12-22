"use client";

import {useCallback,useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import type {Locale} from "@/lib/locale";
import type {AbMotion,mountAbScene} from "./animations/abScene";
import AbGlassImpact from "./AbGlassImpact";

const ART="/assets/images/ab/ab-hero.webp";
const WINDUP="/assets/images/ab/ab-fist-windup.webp";
const STRIKE="/assets/images/ab/ab-fist-strike.webp";
const PUNCH_MS=3250;
const SECTION_LABELS:Record<string,string>={intro:"BOOT / INTRO",services:"SERVICES",projects:"SELECTED WORK","code-lab":"CODE LAB","project-request":"START A PROJECT",process:"THE PROCESS",learn:"LEARN",developers:"THE TEAM",faq:"FAQ",contact:"CONTACT"};
type Chapter={index:number;label:string;hero:boolean;count:number};
export default function AbRobotStage({locale}:{locale:Locale}) {
    const fa=locale==="fa";
    const root=useRef<HTMLDivElement>(null),canvas=useRef<HTMLDivElement>(null);
    const runtime=useRef<Awaited<ReturnType<typeof mountAbScene>>|null>(null);
    const motion=useRef<AbMotion>({x:0,y:0,engaged:false,paused:false,scroll:0,focus:0});
    const [paused,setPaused]=useState(false),[reduced,setReduced]=useState(false),[impact,setImpact]=useState(0),[mode,setMode]=useState<"idle"|"pointer"|"scroll">("idle");
    const [chapter,setChapter]=useState<Chapter>({index:0,label:"BOOT / INTRO",hero:true,count:1});
    const manualPause=useRef(false),impactTimer=useRef(0),trackTimer=useRef(0);
    const [impactPoint,setImpactPoint]=useState({x:.8,y:.53});
    const impactSequence=useRef(0);
    const playImpact=useCallback(()=>{
        if(matchMedia("(prefers-reduced-motion: reduce)").matches||manualPause.current)return;
        motion.current.impactAt=performance.now();runtime.current?.wake();setImpact(n=>n+1);root.current?.setAttribute("data-impact","true");
        window.clearTimeout(impactTimer.current);impactTimer.current=window.setTimeout(()=>{root.current?.removeAttribute("data-impact");setImpact(0);},2550);
    },[]);
    useEffect(()=>{
        const el=root.current,host=canvas.current,shell=el?.closest<HTMLElement>(".site-shell");if(!el||!host||!shell)return;
        const media=matchMedia("(prefers-reduced-motion: reduce)"),desktop=matchMedia("(pointer:fine) and (min-width: 860px)");
        const story=shell.querySelector<HTMLElement>(".ab-scroll-story");if(story)story.dataset.enhanced="true";
        const chapters=Array.from(shell.querySelectorAll<HTMLElement>(".ab-hero, [data-ab-chapter], .site-main .content > section, .site-main .content > .landing-proof, .site-footer"));
        const uniq=[...new Set(chapters)];
        let cancelled=false,loading=false,loadTimer=0,frame=0,lastScroll=window.scrollY,active=-1;
        const clamp=(n:number)=>Math.max(0,Math.min(1,n));
        function load(){if(cancelled||loading||runtime.current||media.matches||!desktop.matches||!host)return;loading=true;void import("./animations/abScene").then(({mountAbScene})=>mountAbScene(host,()=>motion.current,ART)).then(scene=>{if(cancelled||media.matches||!desktop.matches)scene.dispose();else runtime.current=scene;}).catch(()=>{/* Original art remains visible if WebGL is unavailable. */}).finally(()=>{loading=false;});}
        function configure(){setReduced(media.matches);motion.current.paused=media.matches||manualPause.current;if(media.matches||!desktop.matches){runtime.current?.dispose();runtime.current=null;}else load();}
        function signal(next:"scroll"|"pointer"){if(motion.current.paused)return;setMode(next);window.clearTimeout(trackTimer.current);trackTimer.current=window.setTimeout(()=>setMode("idle"),1100);}
        function update(){
            frame=0;if(!el||!shell||!uniq.length)return;
            const vh=window.innerHeight,anchor=vh*(desktop.matches?.48:.61);
            let index=0,distance=Infinity;uniq.forEach((node,i)=>{const b=node.getBoundingClientRect();const d=anchor<b.top?b.top-anchor:anchor>b.bottom?anchor-b.bottom:0;if(d<distance){index=i;distance=d;}});
            const node=uniq[index],progress=clamp(window.scrollY/Math.max(1,document.documentElement.scrollHeight-vh));
            motion.current.scroll=progress;motion.current.focus=uniq.length>1?index/(uniq.length-1):0;motion.current.engaged=node.id==="contact"||node.id==="project-request";
            el.style.setProperty("--story-scroll",String(progress));el.style.setProperty("--story-focus",String(motion.current.focus));shell.style.setProperty("--ab-progress",String(progress));
            if(index!==active){
                if(active>=0){uniq[active].removeAttribute("data-ab-active");if(uniq[active].hasAttribute("data-ab-chapter"))uniq[active].removeAttribute("data-active");}
                active=index;node.setAttribute("data-ab-active","true");
                if(node.hasAttribute("data-ab-chapter")){node.setAttribute("data-active","true");story?.setAttribute("data-active-chapter",String(Number(node.dataset.abChapter)+1));}
                const hero=node.classList.contains("ab-hero");const label=node.dataset.abLabel??SECTION_LABELS[node.id]??(node.classList.contains("site-footer")?"WEBINO / END":node.querySelector("h2")?.textContent?.trim().slice(0,38)??"WEBINO");
                shell.setAttribute("data-ab-section",hero?"intro":node.id||`chapter-${index}`);
                setChapter({index,label,hero,count:uniq.length});
            }
            if(Math.abs(window.scrollY-lastScroll)>2){signal("scroll");if(!desktop.matches&&!motion.current.paused){motion.current.x=Math.sin(progress*Math.PI*2)*.4;motion.current.y=(progress-.5)*.8;}}
            lastScroll=window.scrollY;runtime.current?.wake();
        }
        function schedule(){if(!frame)frame=requestAnimationFrame(update);}
        function move(e:PointerEvent){if(motion.current.paused||!desktop.matches||!el)return;const b=el.getBoundingClientRect();motion.current.x=clamp((e.clientX-b.left)/b.width)*2-1;motion.current.y=clamp((e.clientY-b.top)/b.height)*2-1;el.style.setProperty("--look-x",String(motion.current.x));el.style.setProperty("--look-y",String(motion.current.y));signal("pointer");runtime.current?.wake();}
        function reset(){motion.current.x=motion.current.y=0;el?.style.setProperty("--look-x","0");el?.style.setProperty("--look-y","0");setMode("idle");runtime.current?.wake();}
        window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});shell.addEventListener("pointermove",move,{passive:true});shell.addEventListener("pointerleave",reset);
        media.addEventListener("change",configure);desktop.addEventListener("change",configure);window.addEventListener("webino:ab-intro-complete",playImpact);
        setReduced(media.matches);motion.current.paused=media.matches||manualPause.current;
        let first=false;try{first=!sessionStorage.getItem("webino:ab-intro-v2")&&!location.hash&&!media.matches;}catch{/* Storage optional. */}
        const finishLoad=()=>load();window.addEventListener("webino:ab-intro-complete",finishLoad,{once:true});if(first)loadTimer=window.setTimeout(finishLoad,3250);else load();
        schedule();
        return()=>{cancelled=true;window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);shell.removeEventListener("pointermove",move);shell.removeEventListener("pointerleave",reset);media.removeEventListener("change",configure);desktop.removeEventListener("change",configure);window.removeEventListener("webino:ab-intro-complete",playImpact);window.removeEventListener("webino:ab-intro-complete",finishLoad);window.clearTimeout(loadTimer);window.clearTimeout(impactTimer.current);window.clearTimeout(trackTimer.current);if(frame)cancelAnimationFrame(frame);runtime.current?.dispose();runtime.current=null;if(story)delete story.dataset.enhanced;};
    },[playImpact]);
    useEffect(()=>{manualPause.current=paused;motion.current.paused=paused||reduced;const shell=root.current?.closest(".site-shell");shell?.toggleAttribute("data-ab-paused",paused||reduced);if(paused||reduced){motion.current.x=motion.current.y=0;root.current?.style.setProperty("--look-x","0");root.current?.style.setProperty("--look-y","0");root.current?.removeAttribute("data-impact");setImpact(0);setMode("idle");}runtime.current?.wake();},[paused,reduced]);
    function engage(value:boolean){motion.current.engaged=value;runtime.current?.wake();root.current?.toggleAttribute("data-engaged",value);}
    return <><div ref={root} className="ab-stage ab-persistent-stage" data-paused={paused||reduced?"true":undefined} data-chapter={chapter.index+1} data-hero={chapter.hero?"true":undefined}>
        <div className="ab-stage-orbit" aria-hidden="true"/><div className="ab-ambient-light" aria-hidden="true"/>
        <div className="ab-art" aria-hidden="true">
            <img className="ab-art-fallback" src={ART} width={1536} height={1024} fetchPriority="high" alt=""/>
            <div className="ab-webgl" ref={canvas}/>
        </div>
        <div key={impact} className="ab-punch-layer" aria-hidden="true"><img className="ab-punch-windup" src={WINDUP} width={1536} height={1024} alt=""/><img className="ab-punch-strike" src={STRIKE} width={1536} height={1024} alt=""/></div>
        {chapter.hero&&impact!==0&&typeof document!=="undefined"&&createPortal(<div key={impact} className="ab-glass-screen"><AbGlassImpact point={impactPoint}/></div>,document.body)}
        {!reduced&&chapter.hero&&<button className="ab-palm" type="button" aria-label={fa?"اجرای ضربه دست AB به شیشه":"Replay AB’s glass impact"} disabled={paused||impact!==0} onClick={playImpact} onPointerEnter={()=>engage(true)} onPointerLeave={()=>engage(false)} onFocus={()=>engage(true)} onBlur={()=>engage(false)}>
            <span className="ab-palm-dot" aria-hidden="true"/><span className="ab-palm-label">{fa?"لمس شیشه":"TOUCH GLASS"}</span>
        </button>}
        <div className="ab-tracking" aria-hidden="true" data-tracking={mode!=="idle"?"true":undefined}><i/>{impact&&chapter.hero?"GLASS CONTACT":mode==="pointer"?"POINTER TRACKING":mode==="scroll"?"SCROLL TRACKING":"AB / STANDBY"}</div>
        <div className="ab-viewport-chapter" aria-hidden="true"><span>{String(chapter.index+1).padStart(2,"0")} / {String(chapter.count).padStart(2,"0")}</span><b>{chapter.label}</b></div>
        {!reduced&&<button className="ab-motion-toggle" type="button" aria-pressed={paused} onClick={()=>setPaused(v=>!v)}>{paused?(fa?"فعال‌کردن حرکت":"Play motion"):(fa?"توقف حرکت":"Pause motion")}</button>}
    </div><a className="ab-mobile-badge" href="#intro" aria-label={fa?"بازگشت به ابتدای سایت و ربات AB":"Back to the top and AB"} title={fa?"بازگشت به ابتدا":"Back to top"}><span aria-hidden="true"/></a></>;
}
