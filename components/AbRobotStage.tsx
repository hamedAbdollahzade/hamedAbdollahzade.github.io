"use client";

import {useEffect,useRef,useState} from "react";
import WorldSwitch from "./WorldSwitch";
import type {Locale} from "@/lib/locale";
import type {AbMotion} from "./animations/abScene";
import MotionIntro from "./MotionIntro";
import AbEyeLaser from "./AbEyeLaser";

// Deterministic coordinates keep the server and client star fields identical.
function starLayer(seed:number, count:number, size:number) {
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    return <svg viewBox="0 0 1200 800" preserveAspectRatio="none">
        {Array.from({length:count},(_,i)=>
            <circle key={i} cx={random()*1200} cy={random()*800}
                r={size*(.35+random()*.65)} opacity={.35+random()*.65}
                fill={["#fff","#a2eaff","#cdcaff"][i%3]}/>)}
    </svg>;
}
const space=<div className="ab-space" aria-hidden="true">
    {starLayer(37,420,1.3)}
    {starLayer(61,115,2.1)}
</div>;

const ART="/assets/images/ab/galaxy.webp";
const sections: Record<string, [string,string]> = {
    intro:["خانه","Home"], services:["خدمات","Services"], projects:["پروژه‌ها","Work"],
    playground:["دمو","Demo"], "why-webino":["مزیت‌ها","Benefits"], process:["مراحل","Process"],
    developers:["تیم","Team"], faq:["سؤالات","FAQ"], contact:["تماس","Contact"], footer:["پیوندها","Links"],
};
type Chapter={index:number;label:string;hero:boolean;count:number};
export default function AbRobotStage({locale}:{locale:Locale}) {
    const fa=locale==="fa";
    const root=useRef<HTMLDivElement>(null);
    const motion=useRef<AbMotion>({x:0,y:0,paused:false});
    const [paused,setPaused]=useState(false),[reduced,setReduced]=useState(false),[mode,setMode]=useState<"idle"|"pointer"|"scroll">("idle");
    const [chapter,setChapter]=useState<Chapter>({index:0,label:sections.intro[fa ? 0 : 1],hero:true,count:Object.keys(sections).length});
    const manualPause=useRef(false),trackTimer=useRef(0);
    useEffect(()=>{
        const el=root.current,shell=el?.closest<HTMLElement>(".site-shell");if(!el||!shell)return;
        const media=matchMedia("(prefers-reduced-motion: reduce)"),desktop=matchMedia("(min-width: 860px)");
        const story=shell.querySelector<HTMLElement>(".ab-scroll-story");if(story)story.dataset.enhanced="true";
        const chapters=Array.from(shell.querySelectorAll<HTMLElement>(".ab-hero, [data-ab-chapter], .site-main .content > section, .site-main .content > .landing-proof, .site-footer"));
        const uniq=[...new Set(chapters)];
        const steps = Array.from(shell.querySelectorAll<HTMLElement>("#process .step"));
        const resize = new ResizeObserver(schedule);
        resize.observe(shell);
        let frame=0,lastScroll=window.scrollY,active=-1;
        const clamp=(n:number)=>Math.max(0,Math.min(1,n));
        function configure(){setReduced(media.matches);motion.current.paused=media.matches||manualPause.current;}
        function signal(next:"scroll"|"pointer"){if(motion.current.paused)return;setMode(next);window.clearTimeout(trackTimer.current);trackTimer.current=window.setTimeout(()=>{
            if(motion.current.pointerAt!==undefined) reset();
            else setMode("idle");
        },3000);}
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
            lastScroll=window.scrollY;
        }
        function schedule(){if(!frame)frame=requestAnimationFrame(update);}
        function move(e:PointerEvent){
            if(!el?.hasAttribute("data-hero")||motion.current.paused||!desktop.matches||e.pointerType!=="mouse")return;
            const b=el.querySelector(".ab-art")!.getBoundingClientRect();
            const x=(e.clientX-b.left-b.width*.639)/b.width;
            const y=(e.clientY-b.top-b.height*.473)/b.height;
            motion.current.pointerAt=performance.now();
            motion.current.x=Math.tanh(x*2.7);
            motion.current.y=Math.tanh(y*2.5);
            el.style.setProperty("--look-x",String(motion.current.x));
            el.style.setProperty("--look-y",String(motion.current.y));
            signal("pointer");
        }
        function reset(){window.clearTimeout(trackTimer.current);motion.current.pointerAt=undefined;motion.current.x=motion.current.y=0;el?.style.setProperty("--look-x","0");el?.style.setProperty("--look-y","0");setMode("idle");}
        window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});window.addEventListener("pointermove",move,{passive:true});document.documentElement.addEventListener("pointerleave",reset);window.addEventListener("blur",reset);
        media.addEventListener("change",configure);desktop.addEventListener("change",configure);
        setReduced(media.matches);motion.current.paused=media.matches||manualPause.current;
        schedule();
        return()=>{resize.disconnect();window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);window.removeEventListener("pointermove",move);document.documentElement.removeEventListener("pointerleave",reset);window.removeEventListener("blur",reset);media.removeEventListener("change",configure);desktop.removeEventListener("change",configure);window.clearTimeout(trackTimer.current);if(frame)cancelAnimationFrame(frame);if(story)delete story.dataset.enhanced;};
    },[fa]);
    useEffect(()=>{manualPause.current=paused;motion.current.paused=paused||reduced||!chapter.hero;const shell=root.current?.closest(".site-shell");shell?.toggleAttribute("data-ab-paused",paused||reduced);if(paused||reduced||!chapter.hero){motion.current.pointerAt=undefined;motion.current.x=motion.current.y=0;root.current?.style.setProperty("--look-x","0");root.current?.style.setProperty("--look-y","0");setMode("idle");}},[paused,reduced,chapter.hero]);
    return <><MotionIntro stage={root} motion={motion} fa={fa}/><AbEyeLaser stage={root} motion={motion} disabled={!chapter.hero||paused||reduced}/>
    <div ref={root} className="ab-stage ab-persistent-stage" data-following={mode==="pointer"||undefined} data-paused={paused||reduced?"true":undefined} data-chapter={chapter.index+1} data-hero={chapter.hero?"true":undefined}>
        {chapter.hero&&space}
        <div className="ab-stage-orbit" aria-hidden="true"/><div className="ab-ambient-light" aria-hidden="true"/>
        <div className="ab-art" aria-hidden="true">
            <img className="ab-builder" src={ART} width={1536} height={1024} fetchPriority="high" alt=""/>
            <span className="ab-builder-eye"><i/></span>
            <span className="ab-builder-eye"><i/></span>
        </div>
        {chapter.hero&&<WorldSwitch locale={locale}/>}
        <div className="ab-section-pose" aria-hidden="true"/>
        <div className="ab-tracking" aria-hidden="true" data-tracking={mode!=="idle"?"true":undefined}><i/>{mode==="pointer"?"POINTER TRACKING":mode==="scroll"?"SCROLL TRACKING":"WEBINO / ONLINE"}</div>
        <div className="ab-viewport-chapter" aria-hidden="true"><span>{String(chapter.index+1).padStart(2,"0")} / {String(chapter.count).padStart(2,"0")}</span><b>{chapter.label}</b></div>
        {chapter.hero&&!reduced&&<button className="ab-motion-toggle" type="button" aria-pressed={paused} onClick={()=>setPaused(v=>!v)}>{paused?(fa?"فعال‌کردن حرکت":"Play motion"):(fa?"توقف حرکت":"Pause motion")}</button>}
    </div>
    {!chapter.hero && <div className="ab-current" aria-hidden="true">
        <b dir="ltr">{String(chapter.index+1).padStart(2,"0")} / {chapter.count}</b>
        <span>{chapter.label}</span>
    </div>}
    <a className="ab-mobile-badge" href="#intro" aria-label={fa?"بازگشت به ابتدای سایت و ربات وبینو":"Back to the top and Webino"} title={fa?"بازگشت به ابتدا":"Back to top"}><span aria-hidden="true"/></a></>;
}
