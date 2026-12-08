import Image from "next/image";
import type {Locale} from "@/lib/locale";
import {PROJECT_REQUEST_ID} from "@/lib/locale";
import ProjectBrief from "./ProjectBrief";

export default function ProjectRequestSection({locale}: {locale: Locale}) {
    const fa = locale === "fa";

    return (
        <section className="landing-request landing-bleed" id={PROJECT_REQUEST_ID} aria-labelledby="project-request-title" tabIndex={-1}>
            <div className="landing-wrap landing-request-layout">
                <div className="landing-request-form">
                    <div className="landing-section-head">
                        <div>
                            <h2 id="project-request-title">{fa ? "درخواست پروژه" : "Request a project"}</h2>
                            <p>{fa ? "از ایده و نیازتان بگویید تا مسیر طراحی و اجرا را با هم مشخص کنیم." : "Tell us what you want to build. The form below is in Persian."}</p>
                        </div>
                    </div>
                    <ProjectBrief embedded/>
                </div>
                <div className="request-motion" data-reveal aria-hidden="true">
                    <div className="request-motion-orbits"><i/><i/><i/></div>
                    <div className="request-motion-scene">
                        <div className="request-motion-window">
                            <div className="request-motion-toolbar"><i/><i/><i/></div>
                            <div className="request-motion-preview"><i/><i/><i/></div>
                            <div className="request-motion-tiles"><i/><i/><i/></div>
                        </div>
                        <Image className="request-motion-character" src="/assets/images/hamed-comic-lean.webp"
                            alt="" width={239} height={560}/>
                    </div>
                </div>
            </div>
        </section>
    );
}
