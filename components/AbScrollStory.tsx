"use client";

import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {localePath, type Locale} from "@/lib/locale";
import type {AbMotion,mountAbScene} from "./animations/abScene";
import "./ab-scroll-story.css";

type Service={slug:string;title:string;short:string};
const ART="/assets/images/ab/ab-hero.webp";
const LABELS:Record<string,string>={"ai-solutions":"INTELLIGENCE","website-design":"EXPERIENCE","admin-panel-crm":"SYSTEMS","web-app-pwa":"APPLICATIONS","device-interface":"HARDWARE"};
export default function AbScrollStory({locale,services}:{locale:Locale;services:Service[]}){
    const fa=locale==="fa",root=useRef<HTMLElement>(null),background=useRef<HTMLDivElement>(null),host=useRef<HTMLDivElement>(null);
    const scene=useRef<Awaited<ReturnType<typeof mountAbScene>>|null>(null);
    const motion=useRef<AbMotion>({x:0,y:0,engaged:false,paused:false,scroll:0,focus:0});
    const [active,setActive]=useState(0),[mode,setMode]=useState<"idle"|"scroll"|"pointer">("idle"),[paused,setPaused]=useState(false),[reduced,setReduced]=useState(false);
    const manualPause=useRef(false),activityTimer=useRef(0);const count=services.length+1;
    useEffect(()=>{
        const el=root.current,stage=background.current,canvas=host.current;if(!el||!stage||!canvas)return;
        const reduce=matchMedia("(prefers-reduced-motion: reduce)"),desktop=matchMedia("(pointer:fine) and (min-width: 860px)");
        let cancelled=false,loading=false,near=false,frame=0,lastScroll=window.scrollY;
        const chapters=Array.from(el.querySelectorAll<HTMLElement>("[data-ab-chapter]"));
        el.dataset.enhanced="true";
        const clamp=(n:number)=>Math.max(0,Math.min(1,n));
        function load(){if(cancelled||loading||scene.current||!near||reduce.matches||!desktop.matches||!canvas)return;loading=true;void import("./animations/abScene").then(({mountAbScene})=>mountAbScene(canvas,()=>motion.current,ART)).then(s=>{if(cancelled||reduce.matches||!desktop.matches)s.dispose();else scene.current=s;}).catch(()=>{/* Static masked AB remains visible. */}).finally(()=>{loading=false;});}
        function configure(){setReduced(reduce.matches);motion.current.paused=reduce.matches||manualPause.current;if(reduce.matches||!desktop.matches){scene.current?.dispose();scene.current=null;}else load();}
        function signal(next:"scroll"|"pointer") {if(motion.current.paused)return;setMode(next);window.clearTimeout(activityTimer.current);activityTimer.current=window.setTimeout(()=>setMode("idle"),1000);}
        function update(){
            frame=0;if(!el||!stage)return;
            const rect=el.getBoundingClientRect(), viewport=window.innerHeight;
            const progress=clamp(-rect.top/Math.max(1,rect.height-viewport));
            let index=0,dist=Infinity;const anchor=viewport*(viewport<700?.60:.53);
            chapters.forEach((chapter,i)=>{const r=chapter.getBoundingClientRect(),d=Math.abs(r.top+r.height*.5-anchor);if(d<dist){dist=d;index=i;}});
            setActive(index);motion.current.scroll=progress;motion.current.focus=count>1?index/(count-1):0;motion.current.engaged=index===count-1;
            stage.style.setProperty("--story-scroll",String(progress));stage.style.setProperty("--story-focus",String(motion.current.focus));
            el.style.setProperty("--story-progress",String(progress));
            if(near&&Math.abs(window.scrollY-lastScroll)>2){signal("scroll");if(!desktop.matches&&!motion.current.paused){motion.current.x=Math.sin(progress*Math.PI*2)*.48;motion.current.y=(progress-.5)*.8;}}
            lastScroll=window.scrollY;scene.current?.wake();
        }
        function schedule(){if(!frame)frame=requestAnimationFrame(update);}
        function move(e:PointerEvent){if(!near||motion.current.paused||!desktop.matches||!stage)return;const b=stage.getBoundingClientRect();motion.current.x=clamp((e.clientX-b.left)/b.width)*2-1;motion.current.y=clamp((e.clientY-b.top)/b.height)*2-1;stage.style.setProperty("--look-x",String(motion.current.x));stage.style.setProperty("--look-y",String(motion.current.y));signal("pointer");scene.current?.wake();}
        function leave(){motion.current.x=motion.current.y=0;stage?.style.setProperty("--look-x","0");stage?.style.setProperty("--look-y","0");scene.current?.wake();}
        const io=new IntersectionObserver(([entry])=>{near=entry.isIntersecting;if(near){load();schedule();}else setMode("idle");},{rootMargin:"120px"});io.observe(el);
        window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});el.addEventListener("pointermove",move,{passive:true});el.addEventListener("pointerleave",leave);
        reduce.addEventListener("change",configure);desktop.addEventListener("change",configure);configure();schedule();
        return()=>{cancelled=true;delete el.dataset.enhanced;io.disconnect();window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);el.removeEventListener("pointermove",move);el.removeEventListener("pointerleave",leave);reduce.removeEventListener("change",configure);desktop.removeEventListener("change",configure);if(frame)cancelAnimationFrame(frame);window.clearTimeout(activityTimer.current);scene.current?.dispose();scene.current=null;};
    },[count]);
    useEffect(()=>{manualPause.current=paused;motion.current.paused=paused||reduced;if(paused||reduced){motion.current.x=motion.current.y=0;setMode("idle");background.current?.style.setProperty("--look-x","0");background.current?.style.setProperty("--look-y","0");}scene.current?.wake();},[paused,reduced]);
    const label=active<services.length?(LABELS[services[active].slug]??"SERVICE"):"SELECTED WORK";
    return <section ref={root} id="services" className="ab-scroll-story" aria-labelledby="ab-services-title" data-paused={paused||reduced?"true":undefined} data-active-chapter={active+1}>
        <div className="ab-story-backdrop" ref={background} aria-hidden="true">
            <div className="ab-story-grid"/><div className="ab-ambient-light ab-story-light"/>
            <div className="ab-story-robot">
                <img className="ab-story-fallback" src={ART} width={1536} height={1024} alt="" loading="lazy"/>
                <div ref={host} className="ab-story-webgl"/>
            </div>
            <div className="ab-story-track"><i/><span className="ab-story-track-mode" data-mode={mode}>{mode==="pointer"?"POINTER TRACKING":mode==="scroll"?"SCROLL TRACKING":"AB / LISTENING"}</span><b>{String(active+1).padStart(2,"0")}</b><span>{label}</span></div>
            <div className="ab-story-progress"><span/></div>
        </div>
        <header className="ab-story-header"><div className="ab-section-eyebrow" dir="ltr">01 / THE STUDIO <span>●</span></div><h2 id="ab-services-title">{fa?"از ایده تا تجربهٔ دیجیتال":"From an idea to an experience"}</h2><p>{fa?"اسکرول کن؛ AB هر مرحله را همراهی می‌کند.":"Scroll to explore; AB follows every chapter."}</p>{!reduced&&<button type="button" className="ab-story-pause" aria-pressed={paused} onClick={()=>setPaused(v=>!v)}>{paused?(fa?"فعال‌کردن حرکت":"Play motion"):(fa?"توقف حرکت":"Pause motion")}</button>}</header>
        <div className="ab-story-chapters">
            {services.map((service,i)=><article key={service.slug} data-ab-chapter={i} data-active={active===i?"true":undefined} className="ab-story-chapter">
                <div className="ab-story-card"><div className="ab-section-eyebrow" dir="ltr">{String(i+1).padStart(2,"0")} / {LABELS[service.slug]??"SERVICE"}</div><h3>{service.title}<span>.</span></h3><p>{service.short}</p><Link className="ab-story-cta" href={localePath(locale,`/services/${service.slug}/`)}>{fa?"جزئیات خدمات":"Explore service"} <span aria-hidden="true">↗</span></Link><span className="ab-story-card-number" aria-hidden="true" dir="ltr">{String(i+1).padStart(2,"0")}</span></div>
            </article>)}
            <article data-ab-chapter={services.length} data-active={active===services.length?"true":undefined} className="ab-story-chapter"><div className="ab-story-card ab-story-finale"><div className="ab-section-eyebrow" dir="ltr">{String(count).padStart(2,"0")} / SELECTED WORK</div><h3>{fa?"ایده‌ها به واقعیت تبدیل می‌شوند":"Ideas become reality"}<span>.</span></h3><p>{fa?"نمونه‌های واقعی طراحی و توسعهٔ وبینو را ببین؛ از فروشگاه آنلاین تا پنل‌های هوشمند.":"Explore real Webino projects, from online stores to intelligent interfaces."}</p><a className="ab-story-cta" href="#projects">{fa?"مشاهدهٔ نمونه‌کارها":"View selected work"}<span aria-hidden="true">↓</span></a><span className="ab-story-card-number" aria-hidden="true" dir="ltr">{String(count).padStart(2,"0")}</span></div></article>
        </div>
    </section>;
}
