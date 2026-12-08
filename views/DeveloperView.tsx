import Link from "next/link";
import {notFound} from "next/navigation";
import CodeWindow from "@/components/animations/CodeWindow";
import JsonLd from "@/components/JsonLd";
import Avatar from "@/components/Avatar";
import ProjectCard from "@/components/ProjectCard";
import Shell from "@/components/Shell";
import {getDevelopers, getProjects} from "@/data/localized";
import {PROJECT_REQUEST_PATH, localePath} from "@/lib/locale";
import type {Locale} from "@/lib/locale";
import {AUTHOR_NAMES, SITE, photoAlt, photoObject} from "@/lib/site";
import {UI} from "@/lib/ui";

/** One developer profile in the given language. */
export default function DeveloperView({locale, slug}: {locale: Locale; slug: string}) {
    const t = UI[locale];
    const d = getDevelopers(locale).find((x) => x.slug === slug);
    if (!d) notFound();
    const projects = getProjects(locale).filter((project) => project.author?.en === d.nameEn);
    const url = `${SITE}${localePath(locale, `/developers/${slug}/`)}`;
    // Only Hamed is the site-wide person (#person); every other developer gets an id of their own.
    const isAuthor = slug === "hamed-abdollahzade";
    const personId = isAuthor ? `${SITE}/#person` : `${url}#person`;
    const snippet = [
        "const developer = {",
        `  name: "${d.nameEn}",`,
        `  role: "${d.role}",`,
        `  stack: [${d.skills.slice(0, 3).map((s) => `"${s}"`).join(", ")}],`,
        "  learning: true, // always",
        "};",
    ];

    return (
        <Shell crumbs={[{label: t.developers.crumb, href: localePath(locale, "/developers/")}, {label: d.name}]}>
            <JsonLd data={{
                "@context": "https://schema.org",
                "@graph": [
                    {"@type": "ProfilePage", "@id": `${url}#page`, url, inLanguage: locale, mainEntity: {"@id": personId}, ...(isAuthor && {primaryImageOfPage: {"@id": `${SITE}/#photo`}})},
                    ...(isAuthor ? [photoObject(locale)] : []),
                    {
                        "@type": "Person", "@id": personId, name: d.name, alternateName: isAuthor ? AUTHOR_NAMES.filter((n) => n !== d.name) : d.nameEn, jobTitle: d.role,
                        image: isAuthor ? {"@id": `${SITE}/#photo`} : d.photo ? `${SITE}/${d.photo}` : undefined, url, description: d.bio, knowsAbout: d.skills, worksFor: {"@id": `${SITE}/#org`}, sameAs: d.links.map((l) => l.url),
                    },
                    {"@type": "BreadcrumbList", itemListElement: [
                        {"@type": "ListItem", position: 1, name: "Webino-Dev", item: `${SITE}${localePath(locale, "/")}`},
                        {"@type": "ListItem", position: 2, name: t.developers.crumb, item: `${SITE}${localePath(locale, "/developers/")}`},
                        {"@type": "ListItem", position: 3, name: d.name, item: url},
                    ]},
                ],
            }}/>
            <div className="profile">
                <aside className="card profile-side">
                    <Avatar name={d.name} photo={d.photo} size={128} priority alt={isAuthor ? photoAlt(locale) : `${d.name}، ${d.role}`}/>
                    <h1 className="block-title">{d.name}</h1>
                    <div className="dev-role">{d.role}</div>
                    <ul className="tags" style={{justifyContent: "center"}}>{d.skills.map((s) => <li key={s}>{s}</li>)}</ul>
                    <div className="btn-row" style={{justifyContent: "center"}}>
                        <Link className="btn" href={localePath(locale, PROJECT_REQUEST_PATH)}>{t.developers.collaborate}</Link>
                        {isAuthor && <a className="btn btn--soft" href="/resume/">{t.developers.resume}</a>}
                    </div>
                    <div className="btn-row" style={{justifyContent: "center"}}>
                        {d.links.map((l) => <a className="link-more" key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
                    </div>
                </aside>
                <div className="profile-main">
                    <section className="card page-card">
                        <h2>{t.developers.aboutPerson(d.name)}</h2>
                        <p>{d.bio}</p>
                        <div style={{marginTop: 22}}><CodeWindow file="developer.ts" lines={snippet} label={t.home.codeLabel}/></div>
                    </section>
                    {projects.length > 0 && (
                        <section className="card" aria-labelledby="developer-projects-title">
                            <div className="block-head"><h2 className="block-title" id="developer-projects-title">{t.home.projectsTitle}</h2></div>
                            <div className="grid grid--cards">
                                {projects.map((project) => <ProjectCard key={project.slug} project={project} locale={locale}/>)}
                            </div>
                        </section>
                    )}
                    {d.mentors && (
                        <section className="card" aria-labelledby="mentors-title">
                            <div className="block-head">
                                <div>
                                    <h2 className="block-title" id="mentors-title">{t.developers.mentorsTitle}</h2>
                                    <p className="block-desc">{t.developers.mentorsDesc}</p>
                                </div>
                            </div>
                            <div className="grid grid--cards">
                                {d.mentors.map((m) => (
                                    <article className="mentor-card" key={m.name}>
                                        <h3>{m.name}</h3>
                                        <div className="dev-role">{m.role}</div>
                                        <p>{m.text}</p>
                                        {m.url && <a className="link-more" href={m.url} target="_blank" rel="noopener noreferrer">{m.linkLabel} {t.arrow}</a>}
                                    </article>
                                ))}
                            </div>
                        </section>
                    )}
                    {d.skillGroups && (
                        <section className="card" aria-labelledby="skills-title">
                            <div className="block-head"><h2 className="block-title" id="skills-title">{t.developers.skillsTitle}</h2></div>
                            <div className="skills-grid">
                                {d.skillGroups.map((g) => (
                                    <div className="skill-card" key={g.title}>
                                        <div className="skill-card-icon" aria-hidden="true">
                                            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" dangerouslySetInnerHTML={{__html: g.icon}}/>
                                        </div>
                                        <h3 className="skill-card-title">{g.title}</h3>
                                        <div className="skill-tags">{g.tags.map((tag) => <span className="skill-tag" key={tag}>{tag}</span>)}</div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                    {d.timeline && (
                        <section className="card" aria-labelledby="exp-title">
                            <div className="block-head"><h2 className="block-title" id="exp-title">{t.developers.experienceTitle}</h2></div>
                            <div className="timeline">
                                {d.timeline.map((e) => (
                                    <div className="timeline-item" data-entry={e.kind} key={e.org + (e.period ?? "")}>
                                        <div className="timeline-card">
                                            {e.period && <div className="timeline-period">{e.period}</div>}
                                            <h3 className="timeline-role">{e.role}</h3>
                                            <div className="timeline-org">{e.org}</div>
                                            <p>{e.text}</p>
                                            <div className="timeline-tags">{e.tags.map((tag) => <span className="skill-tag" key={tag}>{tag}</span>)}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </Shell>
    );
}
