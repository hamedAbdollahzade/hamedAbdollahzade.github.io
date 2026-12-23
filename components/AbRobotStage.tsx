"use client";

import {useCallback,useEffect,useRef,useState} from "react";
import {createPortal} from "react-dom";
import type {Locale} from "@/lib/locale";
import type {AbMotion,mountAbScene} from "./animations/abScene";
import MotionIntro from "./MotionIntro";
import AbEyeLaser from "./AbEyeLaser";
import AbGlassImpact from "./AbGlassImpact";

const ART="/assets/images/ab/ab-hero.webp";
const WINDUP="/assets/images/ab/ab-fist-windup.webp";
const STRIKE="/assets/images/ab/ab-fist-strike.webp";
const PUNCH_MS=3250;
const sections: Record<string, [string,string]> = {
    intro:["خانه","Home"], services:["خدمات","Services"], projects:["پروژه‌ها","Work"],
    playground:["دمو","Demo"], "why-webino":["مزیت‌ها","Benefits"], process:["مراحل","Process"],
    developers:["تیم","Team"], faq:["سؤالات","FAQ"], contact:["تماس","Contact"], footer:["پیوندها","Links"],
};
type Chapter={index:number;label:string;hero:boolean;count:number};
export default function AbRobotStage({locale}:{locale:Locale}) {
    const fa=locale==="fa";
    const root=useRef<HTMLDivElement>(null),canvas=useRef<HTMLDivElement>(null);
    const runtime=useRef<Awaited<ReturnType<typeof mountAbScene>>|null>(null);
    const motion=useRef<AbMotion>({x:0,y:0,engaged:false,paused:false});
    const [paused,setPaused]=useState(false),[reduced,setReduced]=useState(false),[impact,setImpact]=useState(0),[mode,setMode]=useState<"idle"|"pointer"|"scroll">("idle");
    const [chapter,setChapter]=useState<Chapter>({index:0,label:sections.intro[fa ? 0 : 1],hero:true,count:Object.keys(sections).length});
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
        const media=matchMedia("(prefers-reduced-motion: reduce)"),desktop=matchMedia("(min-width: 860px)");
        const story=shell.querySelector<HTMLElement>(".ab-scroll-story");if(story)story.dataset.enhanced="true";
        const chapters=Array.from(shell.querySelectorAll<HTMLElement>(".ab-hero, [data-ab-chapter], .site-main .content > section, .site-main .content > .landing-proof, .site-footer"));
        const uniq=[...new Set(chapters)];
        const steps = Array.from(shell.querySelectorAll<HTMLElement>("#process .step"));
        const resize = new ResizeObserver(schedule);
        resize.observe(shell);
        let hasMouse=false,cancelled=false,loading=false,frame=0,lastScroll=window.scrollY,active=-1;
        const clamp=(n:number)=>Math.max(0,Math.min(1,n));
        function load(){if(cancelled||loading||runtime.current||media.matches||!desktop.matches||!host)return;loading=true;void import("./animations/abScene").then(({mountAbScene})=>mountAbScene(host,()=>motion.current,ART)).then(scene=>{if(cancelled||media.matches||!desktop.matches)scene.dispose();else runtime.current=scene;}).catch(()=>{/* Original art remains visible if WebGL is unavailable. */}).finally(()=>{loading=false;});}
        function configure(){setReduced(media.matches);motion.current.paused=media.matches||manualPause.current;if(media.matches||!desktop.matches){runtime.current?.dispose();runtime.current=null;}else load();}
        function signal(next:"scroll"|"pointer"){if(motion.current.paused)return;setMode(next);window.clearTimeout(trackTimer.current);trackTimer.current=window.setTimeout(()=>setMode("idle"),1100);}
        function update(){
            frame=0;if(!el||!shell||!uniq.length)return;
            const vh=window.innerHeight,anchor=vh*(desktop.matches?.48:.61);
            let index=0,distance=Infinity;uniq.forEach((node,i)=>{const b=node.getBoundingClientRect();const d=anchor<b.top?b.top-anchor:anchor>b.bottom?anchor-b.bottom:0;if(d<distance){index=i;distance=d;}});
            const progress=clamp(window.scrollY/Math.max(1,document.documentElement.scrollHeight-vh));
            if (progress >= .999) index = uniq.length - 1;
            const node=uniq[index];
            for (const step of steps) {
                step.toggleAttribute("data-reached", step.getBoundingClientRect().top < vh * .7);
            }
            motion.current.paused=media.matches||manualPause.current||node.id!=="intro";
            shell.style.setProperty("--ab-progress",String(progress));
            if(index!==active){
                if(active>=0){uniq[active].removeAttribute("data-ab-active");if(uniq[active].hasAttribute("data-ab-chapter"))uniq[active].removeAttribute("data-active");}
                active=index;node.setAttribute("data-ab-active","true");
                if(node.hasAttribute("data-ab-chapter")){node.setAttribute("data-active","true");story?.setAttribute("data-active-chapter",String(Number(node.dataset.abChapter)+1));}
                const hero=node.classList.contains("ab-hero");
                const section=node.id || "footer";
                const label=sections[section]?.[fa ? 0 : 1] ?? "";
                shell.setAttribute("data-ab-section",section);
                setChapter({index,label,hero,count:uniq.length});
            }
            if(Math.abs(window.scrollY-lastScroll)>2){signal("scroll");}
            lastScroll=window.scrollY;runtime.current?.wake();
        }
        function schedule(){if(!frame)frame=requestAnimationFrame(update);}
        function move(e:PointerEvent){
            if(!el?.hasAttribute("data-hero")||motion.current.paused||!desktop.matches||e.pointerType!=="mouse")return;
            if(!hasMouse){hasMouse=true;load();}
            const b=el.getBoundingClientRect();
            const x=(e.clientX-b.left-b.width*.48)/b.width;
            const y=(e.clientY-b.top-b.height*.31)/b.height;
            motion.current.x=Math.tanh(x*2.7);
            motion.current.y=Math.tanh(y*2.5);
            el.style.setProperty("--look-x",String(motion.current.x));
            el.style.setProperty("--look-y",String(motion.current.y));
            signal("pointer");runtime.current?.wake();
        }
        function reset(){motion.current.x=motion.current.y=0;el?.style.setProperty("--look-x","0");el?.style.setProperty("--look-y","0");setMode("idle");runtime.current?.wake();}
        window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});window.addEventListener("pointermove",move,{passive:true});document.documentElement.addEventListener("pointerleave",reset);window.addEventListener("blur",reset);
        media.addEventListener("change",configure);desktop.addEventListener("change",configure);
        setReduced(media.matches);motion.current.paused=media.matches||manualPause.current;
        load();
        schedule();
        return()=>{resize.disconnect();cancelled=true;window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);window.removeEventListener("pointermove",move);document.documentElement.removeEventListener("pointerleave",reset);window.removeEventListener("blur",reset);media.removeEventListener("change",configure);desktop.removeEventListener("change",configure);window.clearTimeout(impactTimer.current);window.clearTimeout(trackTimer.current);if(frame)cancelAnimationFrame(frame);runtime.current?.dispose();runtime.current=null;if(story)delete story.dataset.enhanced;};
    },[playImpact,fa]);
    useEffect(()=>{manualPause.current=paused;motion.current.paused=paused||reduced||!chapter.hero;const shell=root.current?.closest(".site-shell");shell?.toggleAttribute("data-ab-paused",paused||reduced);if(paused||reduced){motion.current.x=motion.current.y=0;root.current?.style.setProperty("--look-x","0");root.current?.style.setProperty("--look-y","0");root.current?.removeAttribute("data-impact");setImpact(0);setMode("idle");}runtime.current?.wake();},[paused,reduced,chapter.hero]);
    function engage(value:boolean){motion.current.engaged=value;runtime.current?.wake();root.current?.toggleAttribute("data-engaged",value);}
    return <><MotionIntro stage={root} motion={motion} fa={fa}/><AbEyeLaser stage={root} motion={motion} disabled={!chapter.hero||paused||reduced||impact!==0}/>
    <div ref={root} className="ab-stage ab-persistent-stage" data-paused={paused||reduced?"true":undefined} data-chapter={chapter.index+1} data-hero={chapter.hero?"true":undefined}>
        <div className="ab-stage-orbit" aria-hidden="true"/><div className="ab-ambient-light" aria-hidden="true"/>
        <div className="ab-art" aria-hidden="true">
            <div className="ab-art-fallback">
                <img className="ab-static-body" src={ART} width={1536} height={1024} fetchPriority="high" alt=""/>
                <div className="ab-fallback-head">
                    <img src={ART} width={1536} height={1024} alt=""/>
                    <i style={{left:"42.8%"}}/><i style={{left:"54.5%"}}/>
                </div>
            </div>
            <div className="ab-webgl" ref={canvas}/>
        </div>
        <div key={impact} className="ab-punch-layer" aria-hidden="true"><img className="ab-punch-windup" src={WINDUP} width={1536} height={1024} alt=""/><img className="ab-punch-strike" src={STRIKE} width={1536} height={1024} alt=""/></div>
        {chapter.hero&&impact!==0&&typeof document!=="undefined"&&createPortal(<div key={impact} className="ab-glass-screen"><AbGlassImpact point={impactPoint}/></div>,document.body)}
        {!reduced&&chapter.hero&&<button className="ab-palm" type="button" aria-label={fa?"اجرای ضربه دست AB به شیشه":"Replay AB’s glass impact"} disabled={paused||impact!==0} onClick={playImpact} onPointerEnter={()=>engage(true)} onPointerLeave={()=>engage(false)} onFocus={()=>engage(true)} onBlur={()=>engage(false)}>
            <span className="ab-palm-dot" aria-hidden="true"/><span className="ab-palm-label">{fa?"لمس شیشه":"TOUCH GLASS"}</span>
        </button>}
        <div className="ab-section-pose" aria-hidden="true"/>
        <div className="ab-tracking" aria-hidden="true" data-tracking={mode!=="idle"?"true":undefined}><i/>{impact&&chapter.hero?"GLASS CONTACT":mode==="pointer"?"POINTER TRACKING":mode==="scroll"?"SCROLL TRACKING":"AB / STANDBY"}</div>
        <div className="ab-viewport-chapter" aria-hidden="true"><span>{String(chapter.index+1).padStart(2,"0")} / {String(chapter.count).padStart(2,"0")}</span><b>{chapter.label}</b></div>
        {chapter.hero&&!reduced&&<button className="ab-motion-toggle" type="button" aria-pressed={paused} onClick={()=>setPaused(v=>!v)}>{paused?(fa?"فعال‌کردن حرکت":"Play motion"):(fa?"توقف حرکت":"Pause motion")}</button>}
    </div>
    {!chapter.hero && <div className="ab-current" aria-hidden="true">
        <b dir="ltr">{String(chapter.index+1).padStart(2,"0")} / {chapter.count}</b>
        <span>{chapter.label}</span>
    </div>}
    <a className="ab-mobile-badge" href="#intro" aria-label={fa?"بازگشت به ابتدای سایت و ربات AB":"Back to the top and AB"} title={fa?"بازگشت به ابتدا":"Back to top"}><span aria-hidden="true"/></a></>;
}
