import {Logo} from "./Icons";
import {PROJECT_REQUEST_PATH, localePath, type Locale} from "@/lib/locale";
import "./ab-hero.css";

export default function LandingHero({locale}: {locale: Locale}) {
    const fa=locale==="fa";
    return <section className="creative-cover ab-hero" id="intro" aria-labelledby="landing-title">
        <strong className="cover-brand" dir="ltr"><Logo/></strong>
        <nav aria-label={fa?"دسترسی سریع":"Quick links"}>
            <a href="#services">{fa?"خدمات":"Services"}</a><a href="#projects">{fa?"پروژه‌ها":"Work"}</a>
            <a href={fa?"/blog/":"/en/blog/"}>{fa?"وبلاگ":"Blog"}</a><a href="#contact">{fa?"تماس":"Contact"}</a>
        </nav>
        <div className="ab-grid">
            <div className="ab-copy" dir={fa?"rtl":"ltr"}>
                <div className="ab-kicker" dir="ltr"><span/> WEBINO <i> / </i> 01</div>
                <h1 id="landing-title" dir="ltr" lang="en">BUILD<br/>{" "}WHAT’S<br/>{" "}NEXT<span>.</span></h1>
                <p>{fa?"برای کسب‌وکارت وب‌سایت، فروشگاه اینترنتی، نرم‌افزار اختصاصی و راهکارهای هوش مصنوعی می‌سازیم.":"We build websites, online stores, custom software and AI tools for your business."}</p>
                <div className="ab-actions"><a className="ab-primary" href={localePath(locale,PROJECT_REQUEST_PATH)}>{fa?"شروع پروژه":"Start a project"}<span aria-hidden="true">↗</span></a><a className="ab-secondary" href="#projects">{fa?"نمونه‌کارها":"View work"}<span aria-hidden="true">↘</span></a></div>
            </div>
        </div>
        <div className="ab-bottom" dir="ltr"><span className="ab-id"><i/> WEBINO / STUDIO ONLINE</span><a href="#services">{fa?"اسکرول برای کشف":"SCROLL TO EXPLORE"} ↓</a><div className="cover-spectrum" aria-hidden="true">{Array.from({length:44},(_,i)=><i key={i} style={{height:(12+78*Math.abs(Math.sin(i*.47)*Math.cos(i*.19)))+"%"}}/>)}</div></div>
    </section>;
}
