import {PROJECT_REQUEST_ID, type Locale} from "@/lib/locale";

export default function LandingHero({locale}: {locale: Locale}) {
    const fa = locale === "fa";

    return (
        <section className="creative-cover" id="intro" aria-labelledby="landing-title">
            <strong className="cover-brand" dir="ltr">webino.</strong>
            <h1 className="creative-title" id="landing-title" dir="ltr" lang="en">
                <svg viewBox="0 0 640 340" role="img" aria-label="Creative Developer">
                    <text x="0" y="145" textLength="570" lengthAdjust="spacingAndGlyphs">Creative</text>
                    <text x="0" y="282" textLength="570" lengthAdjust="spacingAndGlyphs">Developer</text>
                    <path stroke="#ff3908" strokeWidth="16" d="M593 6v34 M561 28l32 12 32-12 M571 68l22-28 22 28" />
                </svg>
            </h1>
            <img src="/assets/images/hamed-cutout.webp" width={1254} height={1254} fetchPriority="high"
                alt={fa ? "حامد عبداله‌زاده" : "Hamed Abdollahzade"}/>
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
