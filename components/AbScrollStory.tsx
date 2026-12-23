import Link from "next/link";
import {localePath, type Locale} from "@/lib/locale";
import "./ab-scroll-story.css";

type Service={slug:string;title:string;short:string};
/** Four clear service categories, with links to all five detailed services. */
export default function AbScrollStory({locale,services}:{locale:Locale;services:Service[]}){
    const fa=locale==="fa";
    const groups=[
        {slugs:["website-design"],title:fa?"طراحی وب‌سایت":"Website design",desc:fa?"سایت فروشگاهی، شرکتی و شخصی با تجربهٔ کاربری حرفه‌ای.":"Online stores, business and personal sites."},
        {slugs:["admin-panel-crm"],title:fa?"پنل مدیریت و CRM":"Admin panels & CRM",desc:fa?"مدیریت مشتری، فروش و فرایندهای کسب‌وکار.":"Custom dashboards, CRM and business workflows."},
        {slugs:["web-app-pwa"],title:fa?"اپلیکیشن وب و PWA":"Web apps & PWA",desc:fa?"اپلیکیشن سریع، قابل نصب و سازگار با همهٔ دستگاه‌ها.":"Fast, installable apps for every screen."},
        {slugs:["ai-solutions","device-interface"],title:fa?"هوش مصنوعی و دستگاه‌های هوشمند":"AI & smart devices",desc:fa?"اتوماسیون، دستیار هوشمند و رابط کاربری سخت‌افزار.":"Automation, AI assistants and hardware interfaces."},
    ];
    return <section id="services" className="section ab-scroll-story ab-services-compact" aria-labelledby="ab-services-title">
        <header className="ab-story-header"><div className="ab-section-eyebrow" dir="ltr">02 / SERVICES <span>●</span></div><h2 id="ab-services-title">{fa?"خدمات وبینو":"Webino services"}</h2><p>{fa?"از طراحی سایت تا ساخت ابزارهای هوشمند برای کسب‌وکارت.":"Four ways to build your digital product."}</p></header>
        <div className="ab-services-tiles">
            {groups.map((group,i)=>{const linked=group.slugs.map(slug=>services.find(s=>s.slug===slug)).filter((s):s is Service=>!!s);return <article key={group.slugs[0]} className="ab-service-tile">
                <div className="ab-service-tile-top"><span className="ab-service-icon"><span className="service-model" aria-hidden="true"/></span><span className="ab-service-index" dir="ltr">0{i+1}</span></div>
                <h3>{group.title}</h3><p>{group.desc}</p>
                <div className="ab-service-links">{linked.map((service,j)=><Link aria-label={service.title} key={service.slug} href={localePath(locale,`/services/${service.slug}/`)}>{linked.length===1?(fa?"جزئیات خدمات":"Explore service"):j===0?(fa?"هوش مصنوعی":"AI"):fa?"رابط دستگاه":"Device UI"}<span aria-hidden="true">↗</span></Link>)}</div>
            </article>})}
        </div>
    </section>;
}
