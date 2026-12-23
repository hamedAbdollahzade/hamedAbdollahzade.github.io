"use client";

import {useEffect, useRef, useState} from "react";
import "./code-lab.css";

const sample = {
    HTML: `<main>
  <span>webino.</span>
  <h1>Make it<br>move<span>.</span></h1>
  <button>Change color</button>
</main>`,
    CSS: `body {
  margin: 0;
  display: grid;
  place-items: center;
  min-height: 100vh;
  background: #fcebd7;
  font: bold 22px Arial;
  color: #100f0d;
  --accent: #ff3908;
}
span { color: var(--accent); }
h1 {
  font-size: min(19vw, 82px);
  letter-spacing: -.08em;
  line-height: .88;
  margin: .4em 0;
}
button {
  background: #100f0d;
  color: white;
  padding: 14px 20px;
  border: none;
  border-radius: 40px;
  cursor: pointer;
  font-weight: bold;
}`,
    JS: `const button = document.querySelector("button");
let blue = false;

if (button) button.onclick = () => {
  blue = !blue;
  document.body.style.setProperty(
    "--accent", blue ? "#234cdd" : "#ff3908"
  );
};`
};
type Language = keyof typeof sample;

function preview(code: typeof sample) {
    return `<!doctype html><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<style>${code.CSS}</style><body>${code.HTML}<script>${code.JS.replace(/<\/script/gi,"<\\/script")}<\/script>`;
}

export default function CodeLab({fa}: {fa:boolean}) {
    const [code,setCode] = useState(sample);
    const [lang,setLang] = useState<Language>("HTML");
    const [documentText,setDocumentText] = useState(() => preview(sample));
    const [split,setSplit] = useState(50);
    const panel = useRef<HTMLDivElement>(null);
    const resize = (value:number) => setSplit(Math.round(Math.min(78,Math.max(22,value))));
    useEffect(() => {
        const timer = setTimeout(()=>setDocumentText(preview(code)),300);
        return ()=> clearTimeout(timer);
    },[code]);

    return <section className="section code-lab" id="code-lab" aria-labelledby="lab-title">
        <header className="block-head"><div>
            <h1 className="block-title" id="lab-title">{fa ? "کد بزن، نتیجه رو ببین" : "Code it. See it live."}</h1>
            <p>{fa ? "کد سمت چپ رو تغییر بده و برای تنظیم اندازه، خط وسط رو بکش." : "Edit the code on the left. Drag the divider to resize."}</p>
        </div></header>
        <div className="lab-bar" dir="ltr">
            {(Object.keys(sample) as Language[]).map(key=><button type="button" key={key}
                aria-pressed={lang===key} onClick={()=>setLang(key)}>{key}</button>)}
            <button type="button" onClick={()=>{setCode(sample);setSplit(50);setLang("HTML");}}
                >{fa ? "بازنشانی" : "Reset"}</button>
        </div>
        <div className="lab-panel" dir="ltr" ref={panel} style={{gridTemplateColumns:`calc(${split}% - 10px) 20px minmax(0,1fr)`}}>
            <textarea key={lang} aria-label={lang} spellCheck={false} autoCapitalize="off" autoCorrect="off"
                wrap="off" value={code[lang]} onChange={event=>setCode({...code,[lang]:event.target.value})}/>
            <div className="lab-divider" role="separator" aria-orientation="vertical" tabIndex={0}
                aria-label={fa ? "عرض ویرایشگر" : "Editor width"} aria-valuemin={22} aria-valuemax={78} aria-valuenow={split}
                onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)}
                onPointerMove={e=>{
                    if(!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                    const rect=panel.current!.getBoundingClientRect();
                    resize(100*(e.clientX-rect.left)/rect.width);
                }}
                onDoubleClick={()=>resize(50)}
                onKeyDown={e=>{
                    if(e.key==="ArrowLeft" || e.key==="ArrowRight"){
                        e.preventDefault();
                        resize(split+(e.key==="ArrowLeft"?-3:3));
                    }
                }}/>
            <iframe sandbox="allow-scripts" referrerPolicy="no-referrer" loading="lazy"
                title={fa ? "پیش‌نمایش زنده" : "Live preview"} srcDoc={documentText}/>
        </div>
    </section>;
}
