"use client";

import Image from "next/image";
import Link from "next/link";
import {useRef, useState, type CSSProperties, type PointerEvent} from "react";
import {describeStudioSelection, STUDIO_FEATURES, studioDensities, studioMotions, studioPalettes, studioPreview, studioProjects, studioSampleItems, type StudioSelection} from "@/data/projectStudio";
import {localePath, PROJECT_REQUEST_PATH, type Locale} from "@/lib/locale";
import StudioCanvas from "./animations/StudioCanvas";
import {useStudioDraft} from "./StudioDraft";
import "./project-studio.css";

const DEFAULT_SELECTION: StudioSelection = {
    project: "store", palette: "copper", motion: "slide", brand: "", headline: "", accent: "", feature: 0, density: "roomy",
};
const DEFAULT_ANGLE = -12;
const limitAngle = (angle: number) => Math.min(42, Math.max(-42, angle));

export default function ProjectStudio({locale}: {locale: Locale}) {
    const fa = locale === "fa";
    const [selection, setSelection] = useState(DEFAULT_SELECTION);
    const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
    const [angle, setAngle] = useState(DEFAULT_ANGLE);
    const drag = useRef<{id: number; x: number; angle: number} | null>(null);
    const draft = useStudioDraft();
    const project = studioProjects[selection.project];
    const preview = studioPreview(selection, locale);

    function select<Key extends keyof StudioSelection>(key: Key, value: StudioSelection[Key]) {
        setSelection(previous => previous[key] === value && !(key === "palette" && previous.accent) ? previous : {
            ...previous,
            [key]: value,
            ...(key === "project" ? {feature: 0} : {}),
            ...(key === "palette" ? {accent: ""} : {}),
        });
    }

    function startDrag(event: PointerEvent<HTMLDivElement>) {
        if (event.button !== 0 || !event.isPrimary) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = {id: event.pointerId, x: event.clientX, angle};
    }

    function moveDrag(event: PointerEvent<HTMLDivElement>) {
        const start = drag.current;
        if (!start || start.id !== event.pointerId) return;
        setAngle(limitAngle(start.angle + (event.clientX - start.x) * .28));
    }

    function stopDrag(event: PointerEvent<HTMLDivElement>) {
        if (drag.current?.id === event.pointerId) drag.current = null;
    }

    const stageStyle = {
        "--studio-accent": preview.accent,
        "--studio-surface": preview.surface,
        "--studio-ink": preview.ink,
        "--studio-soft": preview.soft,
        "--studio-on-accent": preview.onAccent,
        "--studio-angle": `${angle}deg`,
    } as CSSProperties;

    return (
        <section className="project-studio" id="project-studio" aria-labelledby="project-studio-title">
            <div className="studio-heading">
                <h2 id="project-studio-title">{fa ? "استودیوی ساخت سایت" : "Website design studio"}</h2>
                <p>{fa ? "نام برند، رنگ و قابلیت اصلی سایتتان را وارد کنید و نمونهٔ زندهٔ آن را روی دسکتاپ و موبایل ببینید." : "Set your brand, color and main feature, then preview how the design looks on desktop and mobile."}</p>
            </div>

            <div className="studio-layout">
                <div className="studio-workbench">
                    <div className="studio-stage" style={stageStyle} data-device={device} data-density={selection.density}
                        onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={stopDrag}
                        onPointerCancel={stopDrag} onLostPointerCapture={stopDrag}>
                        <div className="studio-fallback" aria-hidden="true">
                            <div className="studio-fallback-device" lang={locale}>
                                <div className="studio-fallback-screen" key={`${selection.project}-${selection.palette}-${selection.motion}-${device}`} data-motion={selection.motion}>
                                    <div className="studio-screen-bar"><b dir="auto">{preview.brand}</b><span>{preview.navigation}</span></div>
                                    <div className="studio-screen-content">
                                        <span>{preview.feature}</span>
                                        <strong dir="auto">{preview.headline}</strong>
                                        <span className="studio-screen-action">{preview.action}</span>
                                        {selection.project === "dashboard" ? selection.feature === 0 ? (
                                            <div className="studio-screen-chart">
                                                {[34, 52, 43, 71, 62, 86].map(value => <i key={value} style={{height: `${value}%`}}/>)}
                                            </div>
                                        ) : (
                                            <div className="studio-screen-records">
                                                {studioSampleItems(selection, locale).map(label => <span key={label}>{label}<i/></span>)}
                                            </div>
                                        ) : (
                                            <div className="studio-screen-tiles" data-project={selection.project}>
                                                {studioSampleItems(selection, locale).map(label => <div key={label}><i/><span>{label}</span></div>)}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <StudioCanvas view={{selection, device, yaw: angle, locale}}/>
                        <Image className="studio-presenter" src="/assets/images/hamed-comic-present.webp" width={294} height={560} alt=""/>
                    </div>
                    <div className="studio-preview-tools">
                        <div className="studio-options" role="group" aria-label={fa ? "اندازهٔ پیش‌نمایش" : "Preview device"}>
                            <button type="button" className="studio-option" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>{fa ? "دسکتاپ" : "Desktop"}</button>
                            <button type="button" className="studio-option" aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}>{fa ? "موبایل" : "Mobile"}</button>
                        </div>
                        <div className="studio-options studio-rotation" role="group" aria-label={fa ? "چرخاندن پیش‌نمایش" : "Rotate preview"}>
                            <button type="button" className="studio-option" aria-label={fa ? "چرخش به چپ" : "Rotate left"} onClick={() => setAngle(current => limitAngle(current - 15))}>↶</button>
                            <button type="button" className="studio-option" aria-label={fa ? "بازنشانی زاویه" : "Reset angle"} onClick={() => setAngle(DEFAULT_ANGLE)}>↺</button>
                            <button type="button" className="studio-option" aria-label={fa ? "چرخش به راست" : "Rotate right"} onClick={() => setAngle(current => limitAngle(current + 15))}>↷</button>
                        </div>
                    </div>
                </div>

                <div className="studio-controls">
                    <fieldset>
                        <legend>{fa ? "چه سایتی می‌سازید؟" : "What are you building?"}</legend>
                        <div className="studio-options">
                            {(Object.keys(studioProjects) as (keyof typeof studioProjects)[]).map(key => (
                                <button type="button" className="studio-option" key={key} aria-pressed={selection.project === key} onClick={() => select("project", key)}>{studioProjects[key][locale]}</button>
                            ))}
                        </div>
                    </fieldset>
                    <div className="studio-copy-fields">
                        <label>{fa ? "نام برند" : "Brand name"}
                            <input type="text" dir="auto" maxLength={32} placeholder={project.name} value={selection.brand}
                                onChange={event => select("brand", event.target.value)}/>
                        </label>
                        <label>{fa ? "تیتر اصلی سایت" : "Site headline"}
                            <input type="text" dir="auto" maxLength={52} placeholder={project.headline[locale]} value={selection.headline}
                                onChange={event => select("headline", event.target.value)}/>
                        </label>
                    </div>
                    <fieldset>
                        <legend>{fa ? "قابلیت اصلی" : "Primary feature"}</legend>
                        <div className="studio-options">
                            {STUDIO_FEATURES.map(key => (
                                <button type="button" className="studio-option" key={key} aria-pressed={selection.feature === key} onClick={() => select("feature", key)}>{project.features[key][locale]}</button>
                            ))}
                        </div>
                    </fieldset>
                    <fieldset>
                        <legend>{fa ? "رنگ‌بندی" : "Color palette"}</legend>
                        <div className="studio-options">
                            {(Object.keys(studioPalettes) as (keyof typeof studioPalettes)[]).map(key => (
                                <button type="button" className="studio-option" key={key} aria-pressed={selection.palette === key} onClick={() => select("palette", key)}>
                                    <span className="studio-swatch" style={{backgroundColor: studioPalettes[key].accent}}/>{studioPalettes[key][locale]}
                                </button>
                            ))}
                        </div>
                        <label className="studio-color-picker">
                            <input type="color" value={preview.accent} onChange={event => select("accent", event.target.value)}/>
                            {fa ? "رنگ دلخواه برند" : "Custom brand color"}
                        </label>
                    </fieldset>
                    <fieldset>
                        <legend>{fa ? "چیدمان" : "Layout density"}</legend>
                        <div className="studio-options">
                            {(Object.keys(studioDensities) as (keyof typeof studioDensities)[]).map(key => (
                                <button type="button" className="studio-option" key={key} aria-pressed={selection.density === key}
                                    onClick={() => select("density", key)}>{studioDensities[key][locale]}</button>
                            ))}
                        </div>
                    </fieldset>
                    <fieldset>
                        <legend>{fa ? "ورود پیش‌نمایش" : "Preview entrance"}</legend>
                        <div className="studio-options">
                            {(Object.keys(studioMotions) as (keyof typeof studioMotions)[]).map(key => (
                                <button type="button" className="studio-option" key={key} aria-pressed={selection.motion === key} onClick={() => select("motion", key)}>{studioMotions[key][locale]}</button>
                            ))}
                        </div>
                    </fieldset>
                    <p className="sr-only" aria-live="polite">{describeStudioSelection({...selection, brand: "", headline: ""}, locale)}</p>
                    <div className="studio-actions">
                        <Link className="btn btn--ghost" href={localePath(locale, `/projects/${project.slug}/`)}>{fa ? "دیدن نمونه‌کار مشابه" : "See a related project"}</Link>
                        <a className="btn landing-primary" href={localePath(locale,PROJECT_REQUEST_PATH)} onClick={() => draft?.setDraft(selection)}>{fa ? "انتقال انتخاب‌ها به فرم" : "Use this design in my request"}</a>
                    </div>
                </div>
            </div>
        </section>
    );
}
