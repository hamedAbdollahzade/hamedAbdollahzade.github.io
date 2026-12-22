import Link from "next/link";
import {localePath, type Locale} from "@/lib/locale";
import "./ab-scroll-story.css";

type Service={slug:string;title:string;short:string};
const LABELS:Record<string,string>={"ai-solutions":"INTELLIGENCE","website-design":"EXPERIENCE","admin-panel-crm":"SYSTEMS","web-app-pwa":"APPLICATIONS","device-interface":"HARDWARE"};
/** Semantic chapters share the one persistent AB stage mounted by HomeView. */
export default function AbScrollStory({locale,services}:{locale:Locale;services:Service[]}){
    const fa=locale==="fa",count=services.length+1;
    return <section id="services" className="ab-scroll-story" aria-labelledby="ab-services-title">
        <header className="ab-story-header"><div className="ab-section-eyebrow" dir="ltr">01 / THE STUDIO <span>●</span></div><h2 id="ab-services-title">{fa?"از ایده تا تجربهٔ دیجیتال":"From an idea to an experience"}</h2><p>{fa?"اسکرول کن؛ AB هر مرحله را همراهی می‌کند.":"Scroll to explore; AB follows every chapter."}</p></header>
        <div className="ab-story-chapters">
            {services.map((service,i)=><article key={service.slug} data-ab-chapter={i} data-ab-label={LABELS[service.slug]??"SERVICE"} className="ab-story-chapter">
                <div className="ab-story-card"><div className="ab-section-eyebrow" dir="ltr">{String(i+1).padStart(2,"0")} / {LABELS[service.slug]??"SERVICE"}</div><h3>{service.title}<span>.</span></h3><p>{service.short}</p><Link className="ab-story-cta" href={localePath(locale,`/services/${service.slug}/`)}>{fa?"جزئیات خدمات":"Explore service"} <span aria-hidden="true">↗</span></Link><span className="ab-story-card-number" aria-hidden="true" dir="ltr">{String(i+1).padStart(2,"0")}</span></div>
            </article>)}
            <article data-ab-chapter={services.length} data-ab-label="SELECTED WORK" className="ab-story-chapter"><div className="ab-story-card ab-story-finale"><div className="ab-section-eyebrow" dir="ltr">{String(count).padStart(2,"0")} / SELECTED WORK</div><h3>{fa?"ایده‌ها به واقعیت تبدیل می‌شوند":"Ideas become reality"}<span>.</span></h3><p>{fa?"نمونه‌های واقعی طراحی و توسعهٔ وبینو را ببین؛ از فروشگاه آنلاین تا پنل‌های هوشمند.":"Explore real Webino projects, from online stores to intelligent interfaces."}</p><a className="ab-story-cta" href="#projects">{fa?"مشاهدهٔ نمونه‌کارها":"View selected work"}<span aria-hidden="true">↓</span></a><span className="ab-story-card-number" aria-hidden="true" dir="ltr">{String(count).padStart(2,"0")}</span></div></article>
        </div>
    </section>;
}
