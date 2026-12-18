import {existsSync} from "node:fs";
import {PROJECT_REQUEST_ID, type Locale} from "@/lib/locale";
import {ChevronIcon} from "./Icons";

export default function LandingHero({locale}: {locale: Locale}) {
    const fa = locale === "fa";

    if (existsSync("public/assets/images/webino-creative.webp")) {
        return (
            <section className="creative-cover" id="intro" aria-labelledby="landing-title">
                <h1 className="creative-title" id="landing-title">{fa ? "وبینو، طراح و توسعه‌دهندهٔ وب" : "Webino — Creative Developer"}</h1>
                <img src="/assets/images/webino-creative.webp" width={1672} height={941} fetchPriority="high"
                    alt={fa ? "حامد عبداله‌زاده کنار عنوان Creative Developer" : "Hamed Abdollahzade, Creative Developer"}/>
                <nav aria-label={fa ? "دسترسی سریع" : "Quick links"}>
                    <a href="#services" className="cover-services">{fa ? "خدمات" : "Services"}</a>
                    <a href="#projects" className="cover-projects">{fa ? "نمونه‌کارها" : "Projects"}</a>
                    <a href="#contact" className="cover-contact">{fa ? "تماس" : "Contact"}</a>
                </nav>
                <a className="cover-button" href="#projects">{fa ? "مشاهده نمونه‌کارها" : "View projects"}</a>
                <a className="cover-start" href={`#${PROJECT_REQUEST_ID}`}>{fa ? "شروع پروژه" : "Start a project"}</a>
            </section>
        );
    }

    return (
        <section className="landing-hero" id="intro" aria-labelledby="landing-title">
            <div className="landing-hero-art">
                <img className="landing-hero-photo" src="/assets/images/webino-red-hero-1672.webp"
                    srcSet="/assets/images/webino-red-hero-768.webp 768w, /assets/images/webino-red-hero-1200.webp 1200w, /assets/images/webino-red-hero-1672.webp 1672w"
                    sizes="(max-width: 700px) 120vw, 100vw" width={1672} height={941} fetchPriority="high"
                    alt={fa ? "حامد عبداله‌زاده در استودیوی وبینو با نورپردازی قرمز" : "Hamed Abdollahzade in Webino’s red-lit studio"}/>
            </div>
            <div className="landing-hero-copy">
                <h1 id="landing-title">{fa ? "طراح و توسعه‌دهندهٔ وب" : "Web & Motion Designer"}</h1>
                <div className="landing-hero-actions">
                    <a className="landing-hero-start" href={`#${PROJECT_REQUEST_ID}`}>{fa ? "شروع پروژه" : "Start a project"}</a>
                    <a className="landing-scroll" href="#projects" aria-label={fa ? "دیدن نمونه‌کارها" : "Explore projects"}><ChevronIcon/></a>
                </div>
            </div>
        </section>
    );
}
