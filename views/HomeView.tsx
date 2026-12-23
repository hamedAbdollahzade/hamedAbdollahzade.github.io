import ContactSection from "@/components/ContactSection";
import {ChatIcon, DashboardIcon, LayersIcon, MobileIcon, SparkIcon, UsersIcon} from "@/components/Icons";
import Image from "next/image";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import Avatar from "@/components/Avatar";
import LandingHero from "@/components/LandingHero";
import Playground from "@/components/playground/Playground";
import AbScrollStory from "@/components/AbScrollStory";
import AbRobotStage from "@/components/AbRobotStage";
import "./ab-persistent.css";
import ProjectCard from "@/components/ProjectCard";
import CountUp from "@/components/CountUp";
import Shell from "@/components/Shell";
import {getBrand, getDevelopers, getFaq, getProcess, getProjects, getServices} from "@/data/localized";
import {PROJECT_REQUEST_PATH, localePath} from "@/lib/locale";
import type {Locale} from "@/lib/locale";
import {AUTHOR, AUTHOR_EN, AUTHOR_NAMES, AUTHOR_URL, OG_IMAGE, SITE, photoObject} from "@/lib/site";
import {UI} from "@/lib/ui";
import "./landing.css";

const SAME_AS = ["https://github.com/hamedAbdollahzade", "https://www.linkedin.com/in/hamed-abdollahzade"];

function graph(locale: Locale) {
    const brand = getBrand(locale);
    const t = UI[locale];
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": ["Organization", "ProfessionalService"],
                "@id": `${SITE}/#org`,
                name: "Webino-Dev",
                alternateName: "وبینو دِو",
                url: `${SITE}/`,
                logo: `${SITE}/assets/icons/webino.png`,
                image: OG_IMAGE,
                description: t.home.meta.description,
                telephone: brand.phone,
                email: brand.email,
                address: {"@type": "PostalAddress", addressLocality: "Mashhad", addressCountry: "IR"},
                areaServed: {"@type": "Country", name: "Iran"},
                founder: {"@id": `${SITE}/#person`},
                sameAs: SAME_AS,
                knowsAbout: ["Artificial intelligence", "هوش مصنوعی", "Web development", "Admin panels", "CRM", "ERP", "PWA", "React", "Next.js", "TypeScript"],
            },
            {
                "@type": "Person", "@id": `${SITE}/#person`, name: locale === "fa" ? AUTHOR : AUTHOR_EN,
                alternateName: AUTHOR_NAMES.filter((n) => n !== (locale === "fa" ? AUTHOR : AUTHOR_EN)),
                jobTitle: locale === "fa" ? "توسعه‌دهندهٔ فول‌استک" : "Full-stack developer",
                description: t.home.meta.description,
                image: {"@id": `${SITE}/#photo`}, url: AUTHOR_URL, mainEntityOfPage: `${SITE}${localePath(locale, "/")}`,
                homeLocation: {"@type": "Place", name: locale === "fa" ? "مشهد، ایران" : "Mashhad, Iran"},
                knowsAbout: ["Web design", "طراحی سایت", "Frontend development", "React", "Next.js", "TypeScript", "PWA", "Admin panels", "Artificial intelligence"],
                worksFor: {"@id": `${SITE}/#org`}, sameAs: SAME_AS,
            },
            photoObject(locale),
            {"@type": "WebSite", "@id": `${SITE}/#website`, url: `${SITE}/`, name: "Webino-Dev", alternateName: AUTHOR_NAMES, inLanguage: ["fa", "en"], publisher: {"@id": `${SITE}/#org`}, author: {"@id": `${SITE}/#person`}},
        ],
    };
}

/** The home page in the given language. */
export default function HomeView({locale}: {locale: Locale}) {
    const t = UI[locale];
    const fa = locale === "fa";
    const to = (path: string) => localePath(locale, path);
    const benefits = [
        {Icon: SparkIcon, title: fa ? "طراحی اختصاصی" : "Custom design",
            text: fa ? "قبل از کدنویسی، طرح صفحه‌ها رو با هم مرور می‌کنیم." : "Review page prototypes with us before development starts."},
        {Icon: MobileIcon, title: fa ? "از موبایل تا دسکتاپ" : "Mobile to desktop",
            text: fa ? "چیدمان، فرم‌ها و منوها رو برای اندازه‌های مختلف صفحه تنظیم می‌کنیم." : "Layouts, forms and menus adapt to different screen sizes."},
        {Icon: DashboardIcon, title: fa ? "بارگذاری سریع" : "Fast loading",
            text: fa ? "تصاویر رو فشرده می‌کنیم و محتوای سنگین رو هنگام نیاز بارگذاری می‌کنیم." : "We optimize images and code so pages load faster."},
        {Icon: UsersIcon, title: fa ? "کنترل دسترسی" : "Access control",
            text: fa ? "برای هر نقش در پنل مدیریت، دسترسی‌های مشخصی تعریف می‌کنیم." : "Each role in your dashboard gets its own permissions."},
        {Icon: LayersIcon, title: fa ? "توسعهٔ مرحله‌ای" : "Room to grow",
            text: fa ? "با امکانات ضروری شروع می‌کنیم و قابلیت‌های بعدی رو به همان محصول اضافه می‌کنیم." : "Start with the essentials and add features as your business grows."},
        {Icon: ChatIcon, title: fa ? "پشتیبانی پس از تحویل" : "Support after launch",
            text: fa ? "بعد از انتشار هم برای رفع مشکل و پاسخ به سؤال‌ها کنارت هستیم." : "After launch, we help resolve issues and answer your questions."},
    ];
    const faq = getFaq(locale);
    const developers = getDevelopers(locale);
    const projects = getProjects(locale);
    const services = getServices(locale);
    const process = getProcess(locale);
    const number = new Intl.NumberFormat(locale);
    const stats = [
        [projects.length, fa ? "نمونه‌کار منتشرشده" : "Published projects"],
        [services.length, fa ? "حوزهٔ تخصصی" : "Service areas"],
        [developers.length, fa ? "توسعه‌دهنده" : "Developers"],
    ] as const;
    return (
        <Shell intro={<LandingHero locale={locale}/>} background={<AbRobotStage locale={locale}/>}>
            <JsonLd data={graph(locale)}/>
            <JsonLd data={{"@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({"@type": "Question", name: q, acceptedAnswer: {"@type": "Answer", text: a}}))}}/>

            <AbScrollStory locale={locale} services={services.map(({slug,title,short})=>({slug,title,short}))}/>

            <section className="section landing-projects" id="projects" aria-labelledby="projects-title" data-reveal>
                <span className="landing-anchor" id="showcase" aria-hidden="true"/>
                <div className="landing-section-head">
                    <div>
                        <h2 id="projects-title">{fa ? "نمونه‌کارهای منتخب" : "Selected projects"}</h2>
                        <p>{fa ? "از فروشگاه پوشاک تا مدیریت فروش و آزمون آنلاین" : "From clothing stores to sales dashboards and online exams"}</p>
                    </div>
                </div>
                <Link className="ab-featured-project" href={to("/projects/zhincollection/")} aria-label={fa?"مشاهدهٔ نمونه‌کار ژین کالکشن":"View Zhin Collection project"}>
                    <div className="ab-featured-copy"><div className="ab-section-eyebrow" dir="ltr">03 / SELECTED WORK</div><h3 dir="ltr">ZHIN<br/>COLLECTION<span>.</span></h3><p>{fa?"تجربهٔ فروشگاهی هماهنگ در دسکتاپ و موبایل":"A cohesive storefront across desktop and mobile."}</p><span>{fa?"مشاهدهٔ پروژه":"View case study"} ↗</span></div>
                    <div className="ab-device-visual" aria-hidden="true"><div className="ab-device-desktop"><Image src="/assets/images/zhincollection/home.webp" alt="" width={1440} height={960}/><i/></div><div className="ab-device-phone"><Image src="/assets/images/zhincollection/mobile-home.webp" alt="" width={390} height={844}/></div></div>
                </Link>
                <div className="selected-grid">
                    {["link-crm", "robot-market", "wikiq"].map(slug => {
                        const project = projects.find(item => item.slug === slug);
                        return project && <ProjectCard key={slug} project={project} locale={locale}/>;
                    })}
                </div>
                <Link className="btn landing-primary all-projects" href={to("/projects/")}>
                    {fa ? "مشاهدهٔ همهٔ پروژه‌ها" : "View all projects"} {t.arrow}
                </Link>
            </section>

            <Playground locale={locale}/>

            <section className="landing-proof" id="why-webino" data-ab-label="WHY WEBINO" aria-labelledby="proof-title" data-reveal>
                <div className="landing-section-head landing-section-head--center">
                    <h2 id="proof-title">{fa ? "چرا وبینو؟" : "Why Webino?"}</h2>
                </div>
                <div className="landing-benefits">
                    {benefits.map(({Icon, title, text}) => (
                        <div key={title}>
                            <h3><Icon/>{title}</h3>
                            <p>{text}</p>
                        </div>
                    ))}
                </div>
                <ul aria-label={fa ? "وبینو در یک نگاه" : "Webino at a glance"}>
                    {stats.map(([value, label]) => <li key={label}><strong><CountUp value={value} locale={locale}/></strong><span>{label}</span></li>)}
                </ul>
            </section>

            <section className="section landing-process" id="process" aria-labelledby="process-title" data-reveal>
                <div className="landing-section-head">
                    <div>
                        <h2 id="process-title">{fa ? "از اولین گفتگو تا تحویل پروژه" : "From first conversation to launch"}</h2>
                    </div>
                </div>
                <div className="process-layout">
                    <ol className="steps">
                        {process.map(([title, text], i) => (
                            <li className="step" id={`process-step-${i + 1}`} key={title}><span className="step-num" aria-hidden="true">{number.format(i + 1)}</span><div><h3>{title}</h3><p>{text}</p></div></li>
                        ))}
                    </ol>
                    <Image className="process-robot" src="/assets/images/ab/galaxy-process.webp" width={627} height={627} alt=""/>
                </div>
                <Link className="btn landing-primary" href={to(PROJECT_REQUEST_PATH)}>{fa ? "شروع پروژه" : "Start a project"} ↗</Link>
            </section>

            <section className="section" id="developers" aria-labelledby="devs-title" data-reveal>
                <div className="block-head">
                    <div>
                        <h2 className="block-title" id="devs-title">{fa ? "تیم وبینو" : "Meet Webino"}</h2>
                        <p className="block-desc">{fa ? "برای آشنایی با تجربه و پروژه‌های هر نفر، پروفایلش رو ببین." : "Explore our team’s work on storefronts, sales dashboards and mobile apps."}</p>
                    </div>
                    <Link className="link-more" href={to("/developers/")}>{t.home.allDevs} {t.arrow}</Link>
                </div>
                <div className="grid grid--cards">
                    {developers.map((d) => (
                        <Link className="dev-card" href={to(`/developers/${d.slug}/`)} key={d.slug}>
                            <div className="dev-top">
                                <Avatar name={d.name} size={52}/>
                                <div><h3>{d.name}</h3><div className="dev-role">{d.role}</div></div>
                                <span className="profile-link">{fa ? "پروفایل" : "Profile"} ↗</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="landing-faq landing-bleed" id="faq" aria-labelledby="faq-title" data-reveal>
                <div className="landing-wrap">
                    <div className="landing-section-head landing-section-head--center"><h2 id="faq-title">{t.home.faqTitle}</h2></div>
                    <div className="faq">
                        {faq.map(([q, a]) => <details className="faq-item" name="home-faq" key={q}><summary>{q}</summary><p>{a}</p></details>)}
                    </div>
                </div>
            </section>

            <ContactSection locale={locale}/>
        </Shell>
    );
}
