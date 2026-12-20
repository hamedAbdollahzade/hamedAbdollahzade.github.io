import {PROJECT_REQUEST_ID, type Locale} from "@/lib/locale";

export default function LandingHero({locale}: {locale: Locale}) {
    const fa = locale === "fa";
    return (
        <section className="creative-cover" id="intro" aria-labelledby="landing-title">
            <strong className="cover-brand" dir="ltr">webino<span>.</span></strong>
            <nav aria-label={fa ? "دسترسی سریع" : "Quick links"}>
                <a href="#services">{fa ? "خدمات" : "Services"}</a>
                <a href="#projects">{fa ? "پروژه‌ها" : "Projects"}</a>
                <a href={fa ? "/blog/" : "/en/blog/"}>{fa ? "وبلاگ" : "Blog"}</a>
                <a href={fa ? "/about/" : "/en/about/"}>{fa ? "درباره من" : "About"}</a>
            </nav>
            <div className="cover-heading" dir="ltr" lang="en">
                HAMED ABDOLLAHZADE
                <h1 id="landing-title">Creative <span>Developer</span></h1>
            </div>
            <div className="cover-stage">
                <div className="cover-spectrum" aria-hidden="true">
                    {Array.from({length: 140}, (_, i) =>
                        <i key={i} style={{height: Math.round(9 + 88 * Math.abs(Math.sin(i * .15) * Math.cos(i * .6))) + "%"}}/>
                    )}
                </div>
                <img src="/assets/images/hamed-sofa.webp" width={1536} height={1024} fetchPriority="high"
                    alt={fa ? "حامد عبداله‌زاده" : "Hamed Abdollahzade"}/>
            </div>
            <div className="cover-actions" dir="ltr">
                <a href={`#${PROJECT_REQUEST_ID}`}>↗　{fa ? "شروع پروژه" : "Start a project"}</a>
                <a href="#projects">{fa ? "نمونه‌کارها" : "View work"}</a>
            </div>
            <a className="cover-contact" href="#contact">{fa ? "تماس با من" : "Contact"}　↗</a>
        </section>
    );
}
