import {useEffect, useState} from "react";
import {worlds} from "@/lib/worlds";
import type {Locale} from "@/lib/locale";

export default function WorldSwitch({locale}:{locale:Locale}) {
    const [index,setIndex]=useState(0);
    const [activation,setActivation]=useState(0);
    useEffect(()=>{
        setIndex(Math.max(0,worlds.findIndex(w=>w.id===document.documentElement.dataset.world)));
    },[]);
    const next=(index+1)%worlds.length;
    function changeWorld(){
        const id=worlds[next].id;
        document.documentElement.dataset.world=id;
        try {localStorage.setItem("webino-world",id)} catch { /* The current page still changes. */ }
        setIndex(next);
        setActivation(n=>n+1);
    }
    return <button type="button" className="world-switch" onClick={changeWorld}
        dir={locale==="fa"?"rtl":"ltr"} title={worlds[next][locale]}>
        <span className="world-base" aria-hidden="true"/>
        <svg className="world-gem" viewBox="0 0 64 84" aria-hidden="true">
            <g stroke="#fff" strokeWidth=".8" strokeLinejoin="round">
                <path fill="var(--brand-dark)" d="M32 2 60 29 32 82 4 29Z"/>
                <path fill="var(--brand)" d="M32 2 43 29 21 29Z"/>
                <path fill="var(--world-light)" d="M4 29H21L32 82Z"/>
                <path fill="var(--world-core)" d="M21 29H43L32 82Z"/>
                <path fill="var(--brand)" d="M43 29H60L32 82Z"/>
            </g>
            <path fill="white" d="M21 17 23 27 33 29 23 31 21 41 19 31 9 29 19 27Z"/>
        </svg>
        <span className="world-label">{locale==="fa"?"تغییر جهان":"Change world"}
            <small aria-live="polite">{worlds[index][locale]}</small>
        </span>
        {activation>0&&<span key={activation} aria-hidden="true">
            <svg className="world-spark" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M66 3 57 19 63 21 50 46 M10 46 23 48 26 44 50 46"/>
            </svg>
            <span className="world-wave"/>
        </span>}
    </button>;
}
