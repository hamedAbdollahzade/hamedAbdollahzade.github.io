"use client";

import {useRef, useState} from "react";
import {CompassIcon} from "./Icons";
import "./office-map.css";

// OpenStreetMap way 89147426, Kian Center 1.
const lat = 36.3388302;
const lon = 59.5523103;
const coords = `${lat},${lon}`;
const bounds = [lon-.005, lat-.003, lon+.005, lat+.003].join(",");
const map = `https://www.openstreetmap.org/export/embed.html?bbox=${bounds}&layer=mapnik&marker=${coords}`;

export default function OfficeMap({fa}: {fa:boolean}) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [visible, setVisible] = useState(false);
    const [copied, setCopied] = useState(false);
    const title = fa ? "مجتمع اداری متر مربع" : "Metr Morabba Office Complex";
    const address = fa ? "مشهد، فرامرز عباسی ۳۷، کیان سنتر ۱" : "Kian Center 1, Faramarz Abbasi 37, Mashhad";
    const directions = fa ? "مسیریابی تا دفتر" : "Get directions";
    const links = [
        [fa ? "نشان" : "Neshan", `https://neshan.org/maps/routing/car/destination/${coords}`],
        [fa ? "گوگل مپ" : "Google Maps", `https://www.google.com/maps/dir/?api=1&destination=${coords}`],
        ["Apple Maps", `https://maps.apple.com/?daddr=${coords}`],
        ["Waze", `https://www.waze.com/ul?ll=${coords}&navigate=yes`],
        [fa ? "سایر برنامه‌های اندروید" : "Other Android apps", `geo:${coords}?q=${coords}(Kian%20Center%201)`],
    ];
    return <section className="office" id="location" aria-labelledby="office-title">
        <div className="office-info"><div><h2 id="office-title">{title}</h2><address>{address}</address></div><button className="office-directions" type="button" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}><CompassIcon/>{directions}<span aria-hidden="true">↗</span></button></div>
        <button type="button" className="map-toggle" aria-expanded={visible} onClick={() => setVisible(!visible)}>
            {visible ? (fa ? "بستن نقشه" : "Hide map") : (fa ? "نمایش نقشه" : "Show map")}
        </button>
        {visible && <div className="office-view"><iframe src={map} loading="lazy" title={address} tabIndex={-1} aria-hidden="true"/><a className="office-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a></div>}
        <dialog ref={dialog} className="office-dialog" aria-labelledby="office-choose"
            onClose={()=>setCopied(false)} onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close();}}>
            <div>
                <form method="dialog"><button aria-label={fa?"بستن":"Close"}>×</button></form>
                <h3 id="office-choose">{fa ? "انتخاب مسیریاب" : "Choose a navigation app"}</h3>
                <p>{address}</p>
                <div className="office-options">
                    {links.map(([label,href])=><a key={href} href={href} target={href.startsWith("geo:") ? undefined : "_blank"}
                        rel="noopener noreferrer">{label} ↗</a>)}
                </div>
                <bdi dir="ltr">{coords}</bdi>
                <button type="button" onClick={async()=>{
                    try { await navigator.clipboard.writeText(coords); setCopied(true); }
                    catch { window.prompt(fa?"کپی مختصات":"Copy coordinates",coords); }
                }} aria-live="polite">{copied ? (fa?"کپی شد":"Copied") : (fa?"کپی مختصات":"Copy coordinates")}</button>
            </div>
        </dialog>
    </section>;
}
