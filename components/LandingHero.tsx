import {PROJECT_REQUEST_ID, type Locale} from "@/lib/locale";

export default function LandingHero({locale}: {locale: Locale}) {
    const fa = locale === "fa";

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
