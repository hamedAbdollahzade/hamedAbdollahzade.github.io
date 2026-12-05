import Link from "next/link";
import type {CSSProperties, ReactNode} from "react";
import Avatar from "@/components/Avatar";
import FeaturedProjects from "@/components/FeaturedProjects";
import {BookIcon, CalendarIcon, CheckIcon, ChevronIcon, PieIcon, SearchIcon, ServiceIcon, UsersIcon} from "@/components/Icons";
import {getDevelopers, getProcess, getProjects, getServices} from "@/data/localized";
import {localePath, type Locale} from "@/lib/locale";
import {UI} from "@/lib/ui";

const PROJECT_GROUPS: Record<string, string> = {
    "charm-arad": "stores",
    "classic1store": "stores",
    "aura-shop": "stores",
    "beauty-store": "stores",
    "link-crm": "systems",
    "robot-market": "systems",
};

function PanelHead({title, icon, href, linkLabel}: {title: string; icon: ReactNode; href: string; linkLabel: string}) {
    return (
        <div className="studio-panel-head">
            <h2>{icon}{title}</h2>
            <Link href={href} className="studio-panel-link" aria-label={linkLabel} title={linkLabel}><ChevronIcon/></Link>
        </div>
    );
}

export default function StudioOverview({locale, reading}: {
    locale: Locale;
    reading: {title: string; href: string; meta: string}[];
}) {
    const fa = locale === "fa";
    const t = UI[locale];
    const to = (href: string) => localePath(locale, href);
    const number = new Intl.NumberFormat(locale);
    const projects = getProjects(locale);
    const team = getDevelopers(locale);
    const services = getServices(locale);
    const process = getProcess(locale);
    const featured = projects.map(({slug, title, img, preview, tech}) => ({
        slug, img: preview ?? img, tech,
        title: slug === "robot-market" ? (fa ? "ربات مارکت" : "Robot Market") : title.split(fa ? "؛" : /\s[—–]\s/)[0],
        href: to(`/projects/${slug}/`),
        category: PROJECT_GROUPS[slug] ?? "web",
    }));
    const groups = [
        {id: "stores", title: fa ? "فروشگاه‌ها" : "Stores"},
        {id: "systems", title: fa ? "سامانه‌ها" : "Systems"},
        {id: "web", title: fa ? "وب و اپلیکیشن" : "Web and apps"},
    ].map(group => ({...group, count: featured.filter(project => project.category === group.id).length}));
    const storeShare = (groups[0].count / (projects.length || 1)) * 100;
    const systemEnd = storeShare + (groups[1].count / (projects.length || 1)) * 100;
    const teamTitle = fa ? "اعضای تیم" : "Team members";
    const workflowTitle = fa ? "خط زمانی همکاری" : "Project workflow";
    const statsTitle = fa ? "آمار نمونه‌کارها" : "Portfolio breakdown";
    const notesTitle = fa ? "یادداشت‌ها و آموزش‌ها" : "Notes and tutorials";

    return (
        <section className="studio-overview" aria-label={fa ? "میز کار وبینو" : "Webino workspace"}>
            <h1 className="sr-only">{t.home.meta.title}</h1>
            <FeaturedProjects projects={featured} groups={groups} allLabel={t.home.projectsTitle}
                groupLabel={fa ? "دسته‌بندی نمونه‌کارها" : "Project categories"} detailsLabel={t.home.viewDetails}/>

            <section className="studio-panel studio-team">
                <PanelHead title={teamTitle} icon={<UsersIcon/>} href={to("/developers/")} linkLabel={t.home.allDevs}/>
                <div className="studio-members">
                    {team.map(member => (
                        <details name="studio-member" className="studio-member" key={member.slug}>
                            <summary>
                                <span className="studio-member-avatar"><Avatar name={member.name} photo={member.photo} size={49} alt=""/></span>
                                <span>{member.name}</span>
                            </summary>
                            <div className="studio-member-popover">
                                <div className="studio-member-profile">
                                    <Avatar name={member.name} photo={member.photo} size={46} alt=""/>
                                    <div><strong>{member.name}</strong><small>{member.role}</small></div>
                                </div>
                                <div className="studio-member-actions">
                                    <Link href={to(`/developers/${member.slug}/`)}><UsersIcon/>{fa ? "صفحهٔ توسعه‌دهنده" : "Developer profile"}</Link>
                                    {member.links.slice(0, 1).map(link => <a href={link.url} key={link.url} target="_blank" rel="noopener noreferrer">{link.label}</a>)}
                                </div>
                            </div>
                        </details>
                    ))}
                </div>
            </section>

            <section className="studio-panel studio-workflow">
                <PanelHead title={workflowTitle} icon={<CalendarIcon/>} href={to("/#process")} linkLabel={t.home.processTitle}/>
                <ol className="studio-timeline">
                    {process.map(([title], index) => (
                        <li key={title}>
                            <Link href={to(`/#process-step-${index + 1}`)}>
                                <span className="studio-stage-number">{number.format(index + 1)}</span>
                                <strong>{title}</strong>
                            </Link>
                        </li>
                    ))}
                </ol>
            </section>

            <section className="studio-panel studio-stats">
                <PanelHead title={statsTitle} icon={<PieIcon/>} href={to("/#projects")} linkLabel={t.home.projectsTitle}/>
                <div className="studio-chart" style={{"--store-share": `${storeShare}%`, "--system-end": `${systemEnd}%`} as CSSProperties}>
                    <div className="studio-chart-center"><strong>{number.format(projects.length)}</strong><span>{fa ? "نمونه‌کار" : "projects"}</span></div>
                </div>
                <ul className="studio-legend">
                    {groups.map(group => <li key={group.id} data-group={group.id}><strong>{number.format(group.count)}</strong><span>{group.title}</span></li>)}
                </ul>
            </section>

            <section className="studio-panel studio-services">
                <PanelHead title={t.nav.services} icon={<CheckIcon/>} href={to("/#services")} linkLabel={t.home.servicesTitle}/>
                <ul className="studio-service-list">
                    {services.map(service => (
                        <li key={service.slug}><Link href={to(`/services/${service.slug}/`)}>
                            <span className="studio-service-icon"><ServiceIcon slug={service.slug}/></span>
                            <strong>{service.title}</strong><ChevronIcon/>
                        </Link></li>
                    ))}
                </ul>
            </section>

            <section className="studio-panel studio-notes">
                <div className="studio-panel-head">
                    <h2>{notesTitle}</h2>
                    <Link className="studio-notes-action" href={to("/#learn")} aria-label={t.home.learnTitle} title={t.home.learnTitle}><SearchIcon/></Link>
                </div>
                <div className="studio-note-list">
                    {reading.map(item => (
                        <Link className="studio-note" key={item.href} href={item.href}>
                            <span className="studio-note-icon"><BookIcon/></span>
                            <span><strong>{item.title}</strong><small>{item.meta}</small></span>
                            <ChevronIcon/>
                        </Link>
                    ))}
                </div>
                <Link className="studio-notes-more" href={to("/blog/")}>{t.home.allLearn}<ChevronIcon/></Link>
            </section>
        </section>
    );
}
