"use client";

import {useCallback, useEffect, useRef, useState} from "react";
import {useLocale} from "./LocaleProvider";
import "./soundtrack.css";

function createPlayer() {
    const context = new AudioContext();
    const audio = new Audio("/assets/sundown.mp3");
    audio.loop = true;
    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = .65;
    const volume = context.createGain();
    volume.gain.value = .23;
    context.createMediaElementSource(audio).connect(analyser).connect(volume).connect(context.destination);
    return {audio, context, analyser};
}

export default function Soundtrack() {
    const fa = useLocale().locale === "fa";
    const player = useRef<ReturnType<typeof createPlayer> | null>(null);
    const [playing, setPlaying] = useState(false);
    const [failed, setFailed] = useState(false);

    useEffect(() => () => {
        player.current?.audio.pause();
        void player.current?.context.close();
        player.current = null;
    }, []);

    useEffect(() => {
        if (!playing || !player.current) return;
        const {analyser} = player.current;
        const bins = new Uint8Array(analyser.frequencyBinCount);
        const style = document.body.style;
        document.body.dataset.abAudio="playing";
        const motion = matchMedia("(prefers-reduced-motion: reduce)");
        let spectrum: Element | null = null;
        let bars: HTMLElement[] = [];
        function resetBars() {
            bars.forEach(bar => bar.style.removeProperty("transform"));
        }
        motion.addEventListener("change", resetBars);
        let last = 0;
        let frame = 0;
        function draw(time: number) {
            frame = requestAnimationFrame(draw);
            if (time - last < 50 || motion.matches) return;
            last = time;
            analyser.getByteFrequencyData(bins);
            const peak = (hz: number) => Math.round(hz * analyser.fftSize / analyser.context.sampleRate);
            if (!spectrum?.isConnected) {
                spectrum = document.querySelector(".cover-spectrum");
                bars = Array.from(spectrum?.querySelectorAll("i") ?? []);
            }
            // Mirror logarithmic frequency bands around the portrait.
            if (spectrum && bars.length > 1 && spectrum.getBoundingClientRect().bottom > 0) {
                bars.forEach((bar, i) => {
                    const distance = Math.abs(2 * i / (bars.length - 1) - 1);
                    const energy = bins[peak(55 * 90 ** (1 - distance))] / 255;
                    bar.style.transform = `scaleY(${.32 + energy * 1.5})`;
                });
            }
            const bass = Math.max(...bins.subarray(peak(40), peak(140))) / 255;
            const melody = Math.max(...bins.subarray(peak(400), peak(1600))) / 255;
            style.setProperty("--beat", String(bass ** 4));
            style.setProperty("--tone", String(18 + 260 * melody ** 3));
        }
        frame = requestAnimationFrame(draw);
        return () => {
            cancelAnimationFrame(frame);
            motion.removeEventListener("change", resetBars);
            resetBars();
            style.removeProperty("--beat");
            style.removeProperty("--tone");
            delete document.body.dataset.abAudio;
        };
    }, [playing]);

    const starting = useRef(false);
    const begin = useCallback(async (automatic: boolean) => {
        if(starting.current)return;
        starting.current=true;
        try {
            if(automatic){try{if(localStorage.getItem("webino:sound-preference")==="off")return;}catch{/* Storage optional. */}}
            const p=player.current??=createPlayer();
            if(!p.audio.paused)return;
            p.audio.onplaying=()=>{setPlaying(true);setFailed(false);};
            p.audio.onpause=p.audio.onwaiting=()=>setPlaying(false);
            p.audio.onerror=()=>{setFailed(true);setPlaying(false);};
            await Promise.all([p.context.resume(),p.audio.play()]);
        }catch(error){
            if(error instanceof DOMException&&(error.name==="NotAllowedError"||error.name==="AbortError")){if(!automatic)setFailed(true);return;}
            player.current?.audio.pause();if(!automatic)setFailed(true);setPlaying(false);
        }finally{starting.current=false;}
    },[]);

    useEffect(()=>{
        let manuallyOff=false;try{manuallyOff=localStorage.getItem("webino:sound-preference")==="off";}catch{/* Storage optional. */}
        if(manuallyOff)return;
        const controller=new AbortController();
        // Play only on genuine activation rather than hover/scroll, which browsers may block.
        const activate=(event:Event)=>{
            const target=event.target;
            if(target instanceof Element&&target.closest(".soundtrack")) {controller.abort();return;}
            if(event instanceof KeyboardEvent && (event.altKey||event.ctrlKey||event.metaKey||event.key==="Tab"))return;
            controller.abort();void begin(true);
        };
        window.addEventListener("pointerup",activate,{signal:controller.signal,passive:true});
        window.addEventListener("keydown",activate,{signal:controller.signal});
        return()=>controller.abort();
    },[begin]);

    async function toggle(){
        setFailed(false);
        if(player.current&&!player.current.audio.paused){player.current.audio.pause();try{localStorage.setItem("webino:sound-preference","off");}catch{/* Storage optional. */}return;}
        try{localStorage.setItem("webino:sound-preference","on");}catch{/* Storage optional. */}
        await begin(false);
    }

    const label = failed ? (fa ? "خطای پخش، تلاش دوباره" : "Playback failed, retry")
        : playing ? (fa ? "توقف موسیقی" : "Pause music") : (fa ? "پخش موسیقی" : "Play music");
    return <>
        {playing && <div className="music-glow" aria-hidden="true"/>}
            <button className="icon-btn soundtrack" type="button" onClick={toggle} aria-label={label} title={label + " · Sundown"}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    {failed ? <path d="M12 5v9m0 4v1"/> : playing ? <path d="M3 10v4m4-9v14m5-16v18m5-14v10m4-7v4"/>
                        : <><path d="M9 17V6l11-3v11"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="14" rx="3" ry="2.5"/></>}
                </svg>
            </button>
    </>;
}
