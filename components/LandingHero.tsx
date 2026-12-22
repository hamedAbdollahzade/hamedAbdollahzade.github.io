import {PROJECT_REQUEST_ID, type Locale} from "@/lib/locale";
import AbRobotStage from "./AbRobotStage";
import "./ab-hero.css";

export default function LandingHero({locale}: {locale: Locale}) {
    const fa=locale==="fa";
    return <section className="creative-cover ab-hero" id="intro" aria-labelledby="landing-title">
        <strong className="cover-brand" dir="ltr">webino<span>.</span></strong>
        <nav aria-label={fa?"دسترسی سریع":"Quick links"}>
            <a href="#services">{fa?"خدمات":"Services"}</a><a href="#projects">{fa?"پروژه‌ها":"Work"}</a>
            <a href={fa?"/blog/":"/en/blog/"}>{fa?"وبلاگ":"Blog"}</a><a href="#contact">{fa?"تماس":"Contact"}</a>
        </nav>
        <div className="ab-grid">
            <div className="ab-copy" dir={fa?"rtl":"ltr"}>
                <div className="ab-kicker" dir="ltr"><span/> WEBINO BY HAMED AB <i> / </i> 01</div>
                <h1 id="landing-title" dir="ltr" lang="en">BUILD<br/>WHAT’S<br/>NEXT<span>.</span></h1>
                <p>{fa?"طراحی و توسعهٔ تجربه‌های دیجیتال؛ از اولین ایده تا یک محصول واقعی و ماندگار.":"Creative development studio. From the first idea to a digital experience that lasts."}</p>
                <div className="ab-actions"><a className="ab-primary" href={`#${PROJECT_REQUEST_ID}`}>{fa?"شروع پروژه":"Start a project"}<span aria-hidden="true">↗</span></a><a className="ab-secondary" href="#projects">{fa?"نمونه‌کارها":"View work"}<span aria-hidden="true">↘</span></a></div>
            </div>
            <AbRobotStage locale={locale}/>
        </div>
        <div className="ab-bottom" dir="ltr"><span className="ab-id"><i/> AB / STUDIO ONLINE</span><a href="#services">{fa?"اسکرول برای کشف":"SCROLL TO EXPLORE"} ↓</a><div className="cover-spectrum" aria-hidden="true">{Array.from({length:44},(_,i)=><i key={i} style={{height:(12+78*Math.abs(Math.sin(i*.47)*Math.cos(i*.19)))+"%"}}/>)}</div></div>
    </section>;
}
