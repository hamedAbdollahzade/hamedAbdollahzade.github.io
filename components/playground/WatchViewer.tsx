import {useEffect, useRef, useState} from "react";
import type {mountWatch} from "./watch";

const initial = {yaw: -.32, pitch: .13, zoom: 1};

export default function WatchViewer({color, finish, fa}: {color: string; finish: string; fa: boolean}) {
    const host = useRef<HTMLDivElement>(null);
    const model = useRef<ReturnType<typeof mountWatch> | null>(null);
    const pointer = useRef<{x:number; y:number; id:number} | null>(null);
    const [mode,setMode] = useState<"flat"|"loading"|"ready"|"fallback">("flat");
    const [view,setView] = useState(initial);
    const active = mode === "loading" || mode === "ready";
    useEffect(() => {
        if (!active) return;
        let cancelled = false;
        import("./watch").then(({mountWatch}) => {
            if (cancelled || !host.current) return;
            model.current = mountWatch(host.current);
            setMode("ready");
        }).catch(() => { if (!cancelled) setMode("fallback"); });
        return () => { cancelled=true; model.current?.dispose(); model.current=null; };
    },[active]);
    useEffect(() => {
        model.current?.update(color,finish,view.yaw,view.pitch,view.zoom);
    },[mode,color,finish,view]);

    function rotate(dx:number,dy:number) {
        setView(old=>({...old,yaw:old.yaw+dx,pitch:Math.max(-1.3,Math.min(1.3,old.pitch+dy))}));
    }
    const ready = mode === "ready";
    return <div className="lab-viewer">
        <div className="lab-stage" data-interactive={ready} ref={host}
            role="img" aria-label={fa?"ساعت مچی وبینو":"Webino wristwatch"}
            onPointerDown={e=>{
                if(!ready || !e.isPrimary) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                pointer.current={x:e.clientX,y:e.clientY,id:e.pointerId};
            }}
            onLostPointerCapture={()=>{pointer.current=null;}}
            onPointerMove={e=>{
                const last=pointer.current;
                if(!last || last.id!==e.pointerId) return;
                rotate((e.clientX-last.x)*.018,(e.clientY-last.y)*.018);
                last.x=e.clientX;last.y=e.clientY;
            }}>
            {!ready && <svg viewBox="-110 -127 220 254" aria-hidden="true" style={{transform:"scale("+view.zoom+")"}}>
                <defs>
                    <linearGradient id="case-light"><stop stopColor="#000" stopOpacity=".4"/><stop offset=".38" stopColor="#fff" stopOpacity=".6"/><stop offset=".6" stopOpacity=".18"/><stop offset="1" stopColor="#fff" stopOpacity=".5"/></linearGradient>
                    <radialGradient id="dial" cx=".35" cy=".2" r=".9"><stop stopColor="#285267"/><stop offset="1" stopColor="#040e19"/></radialGradient>
                </defs>
                <g transform="rotate(-16)">
                    <rect x="-24" y="-120" width="48" height="240" fill={color} rx="6"/>
                    <path d="M-20 -115V115M20 -115V115" stroke="#fff6" strokeDasharray="2 2"/>
                    <rect x="48" y="-5" width="11" height="10" rx="2" fill={finish}/>
                    <rect x="-31" y="-57" width="62" height="114" rx="5" fill={finish}/>
                    <circle r="53" fill={finish}/><circle r="53" fill="url(#case-light)"/>
                    <circle r="48" fill="url(#dial)" stroke="#07111b" strokeWidth="2"/>
                    <circle r="44" fill="none" stroke="#aed5da" strokeDasharray="0.6 4.008"/>
                    {Array.from({length:12},(_,i)=><path key={i} d="M0 -45V-39" transform={'rotate('+i*30+')'} stroke="white" strokeWidth="1.5"/>)}
                    <text y="-17" fontSize="5" fontWeight="800" textAnchor="middle" fill="white">WEBINO</text>
                    <text y="23" fontSize="4" textAnchor="middle" fill="#78eef5">STUDIO 01</text>
                    <path d="M-21 -15L0 0L32 -18" stroke="white" strokeWidth="2.5" fill="none"/>
                    <path d="M0 0L16 38" stroke="#78eef5"/><circle r="2.5" fill={finish}/>
                </g>
            </svg>}
        </div>
        <div className="lab-view-controls" dir="ltr">
            {mode==="flat" || mode==="loading" ? <button disabled={active} onClick={()=>setMode("loading")}>
                {active ? (fa?"در حال ساخت مدل…":"Loading model…") : (fa?"نمایش سه‌بعدی":"Explore in 3D")}
            </button> : <>
                {ready && <><button aria-label={fa?"چرخش به چپ":"Rotate left"} onClick={()=>rotate(-.5,0)}>↶</button>
                <button aria-label={fa?"چرخش به راست":"Rotate right"} onClick={()=>rotate(.5,0)}>↷</button></>}
                <button aria-label={fa?"کوچک‌نمایی":"Zoom out"} disabled={view.zoom<=.8} onClick={()=>setView({...view,zoom:Math.max(.8,view.zoom-.25)})}>−</button>
                <button aria-label={fa?"بزرگ‌نمایی":"Zoom in"} disabled={view.zoom>=2} onClick={()=>setView({...view,zoom:Math.min(2,view.zoom+.25)})}>+</button>
                <button onClick={()=>setView(initial)}>{fa?"بازنشانی":"Reset"}</button>
            </>}
        </div>
        <small role="status">{ready ? (fa?"برای چرخوندن ساعت، روی اون بکش.":"Drag the watch to rotate.") :
            mode==="fallback" ? (fa?"نمای سه‌بعدی در دسترس نیست. پیش‌نمایش دوبعدی فعال است.":"3D unavailable. Showing a 2D preview.") :
            (fa?"رنگ بند و جنس قاب رو امتحان کن.":"Try different straps and finishes.")}</small>
    </div>;
}
