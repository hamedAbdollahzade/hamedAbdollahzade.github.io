import Link from "next/link";
import {PhoneIcon, ServiceIcon, WhatsAppIcon} from "@/components/Icons";
import JsonLd from "@/components/JsonLd";
import OpenChat from "@/components/OpenChat";
import Avatar from "@/components/Avatar";
import PortfolioStage from "@/components/PortfolioStage";
import ProjectCard from "@/components/ProjectCard";
import Shell from "@/components/Shell";
import {getBrand, getCourseCopy, getCourses, getDevelopers, getFaq, getProcess, getProjects, getServices} from "@/data/localized";
import {getPosts} from "@/lib/blog";
import {localePath} from "@/lib/locale";
import type {Locale} from "@/lib/locale";
import {AUTHOR, AUTHOR_EN, AUTHOR_NAMES, AUTHOR_PHOTO, AUTHOR_URL, OG_IMAGE, SITE, photoAlt, photoObject, summarize, waLink} from "@/lib/site";
import {UI} from "@/lib/ui";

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
    const brand = getBrand(locale);
    const to = (path: string) => localePath(locale, path);
    const posts = getPosts();
    const courses = getCourses()
        .map((c) => ({...c, ...getCourseCopy(c.title, locale), count: posts.filter((p) => p.category === c.title).length}))
        .filter((c) => c.count > 0);
    const faq = getFaq(locale);
    const developers = getDevelopers(locale);
    const lead = developers[0];
    const projects = getProjects(locale);
    const works = projects.map(({slug, title, preview, img, description, tech}) => ({
        slug,
        title: slug === "robot-market"
            ? locale === "fa" ? "ربات مارکت" : "Robot Market"
            : title.split(locale === "fa" ? "؛" : /:\s|\s[·—–]\s/)[0],
        fullTitle: title,
        image: `/${img}`,
        tile: `/${preview ?? img}`,
        description: summarize(description, 235),
        tech: tech.slice(0, 5),
    }));

    return (
        <Shell intro={<PortfolioStage locale={locale} works={works} portrait={new URL(AUTHOR_PHOTO).pathname}/>}>
            <JsonLd data={graph(locale)}/>
            <JsonLd data={{"@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({"@type": "Question", name: q, acceptedAnswer: {"@type": "Answer", text: a}}))}}/>

            <section className="section" id="projects" aria-labelledby="projects-title" data-reveal>
                <div className="block-head">
                    <div>
                        <h2 className="block-title" id="projects-title">{t.home.projectsTitle}</h2>
                        <p className="block-desc">{t.home.projectsDesc}</p>
                    </div>
                </div>
                <div className="grid grid--cards">
                    {projects.map((project) => <ProjectCard key={project.slug} project={project} locale={locale}/>)}
                </div>
            </section>

            <section className="section" id="services" aria-labelledby="services-title" data-reveal>
                <div className="block-head">
                    <div>
                        <h2 className="block-title" id="services-title">{t.home.servicesTitle}</h2>
                        <p className="block-desc">{t.home.servicesDesc}</p>
                    </div>
                </div>
                <div className="grid grid--services">
                    {getServices(locale).map((s) => (
                        <Link className="tile-card" href={to(`/services/${s.slug}/`)} key={s.slug}>
                            <span className="tile-icon"><ServiceIcon slug={s.slug}/></span>
                            <h3>{s.title}</h3>
                            <p>{s.short}</p>
                            <span className="tile-more">{t.home.more} {t.arrow}</span>
                        </Link>
                    ))}
                </div>
            </section>



            <section className="section" id="learn" aria-labelledby="learn-title" data-reveal>
                <div className="block-head">
                    <div>
                        <h2 className="block-title" id="learn-title">{t.home.learnTitle}</h2>
                        <p className="block-desc">{t.home.learnDesc(posts.length.toLocaleString(locale === "fa" ? "fa-IR" : "en-US"))}</p>
                    </div>
                    <Link className="link-more" href={to("/blog/")}>{t.home.allLearn} {t.arrow}</Link>
                </div>
                <div className="grid grid--services">
                    {courses.map((c) => (
                        <Link className="tile-card" href={to(`/blog/#${c.slug}`)} key={c.slug}>
                            <h3>{c.title}</h3>
                            <p>{c.description}</p>
                            <span className="tile-more">{c.count.toLocaleString(locale === "fa" ? "fa-IR" : "en-US")} {t.home.lessons} {t.arrow}</span>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="section" id="developers" aria-labelledby="devs-title" data-reveal>
                <div className="block-head">
                    <div>
                        <h2 className="block-title" id="devs-title">{t.home.devsTitle}</h2>
                        <p className="block-desc">{t.home.devsDesc}</p>
                    </div>
                    <Link className="link-more" href={to("/developers/")}>{t.home.allDevs} {t.arrow}</Link>
                </div>
                <div className="grid grid--cards">
                    {developers.map((d) => (
                        <Link className="dev-card" href={to(`/developers/${d.slug}/`)} key={d.slug}>
                            <div className="dev-top">
                                <Avatar name={d.name} photo={d.photo} size={72} alt={d.slug === "hamed-abdollahzade" ? photoAlt(locale) : `${d.name}، ${d.role}`}/>
                                <div><h3>{d.name}</h3><div className="dev-role">{d.role}</div></div>
                            </div>
                            <p>{summarize(d.bio, 150)}</p>
                            <ul className="tags">{d.skills.slice(0, 5).map((s) => <li key={s}>{s}</li>)}</ul>
                        </Link>
                    ))}
                </div>
            </section>

            <section className="section" id="process" aria-labelledby="process-title" data-reveal>
                <div className="block-head"><h2 className="block-title" id="process-title">{t.home.processTitle}</h2></div>
                <ol className="steps">
                    {getProcess(locale).map(([title, text], i) => (
                        <li className="step" id={`process-step-${i + 1}`} key={title}><span className="step-num">{i + 1}</span><h3>{title}</h3><p>{text}</p></li>
                    ))}
                </ol>
            </section>

            <section className="section" id="faq" aria-labelledby="faq-title" data-reveal>
                <div className="block-head"><h2 className="block-title" id="faq-title">{t.home.faqTitle}</h2></div>
                <div className="faq">
                    {faq.map(([q, a]) => <details className="faq-item" key={q}><summary>{q}</summary><p>{a}</p></details>)}
                </div>
            </section>

            <section className="cta-card" id="contact" aria-labelledby="contact-title" data-reveal>
                <div className="cta-text">
                    <h2 id="contact-title">{t.home.ctaTitle}</h2>
                    <p>{t.home.ctaText}</p>
                    <div className="btn-row">
                        <OpenChat className="btn btn--lg">{t.home.startChat}</OpenChat>
                        <a className="btn btn--lg btn--wa" href={waLink(t.chat.defaultWa)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon/>{t.footer.whatsapp}</a>
                        <a className="btn btn--lg btn--ghost" href={`tel:${brand.phone}`}><PhoneIcon/>{t.home.callPhone}</a>
                    </div>
                </div>
                {lead && (
                    <div className="cta-bubble" aria-hidden="true">
                        <Avatar name={lead.name} photo={lead.photo} size={56}/>
                        <div><strong>{lead.name}</strong><span>{t.chat.tipTitle}</span><small>{t.chat.status}</small></div>
                    </div>
                )}
            </section>
        </Shell>
    );
}
