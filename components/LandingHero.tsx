import {PROJECT_REQUEST_ID, type Locale} from "@/lib/locale";

export default function LandingHero({locale}: {locale: Locale}) {
    const fa = locale === "fa";

    return (
        <section className="creative-cover" id="intro" aria-labelledby="landing-title">
            <strong className="cover-brand" dir="ltr">webino.</strong>
            <h1 className="creative-title" id="landing-title" dir="ltr" lang="en">
                <svg viewBox="0 0 640 340" role="img" aria-label="Creative Developer">
                    <defs>
                        <linearGradient id="pendant-metal">
                            <stop stopColor="#0d0b09"/>
                            <stop offset=".32" stopColor="#514940"/>
                            <stop offset=".64" stopColor="#201c18"/>
                            <stop offset="1" stopColor="#070605"/>
                        </linearGradient>
                        <radialGradient id="pendant-beam" cy="0" r="1" gradientTransform="translate(.25 0) scale(.5 1)">
                            <stop stopColor="#fff5b8" stopOpacity=".95"/>
                            <stop offset=".38" stopColor="#ffb238" stopOpacity=".55"/>
                            <stop offset="1" stopColor="#ff6800" stopOpacity="0"/>
                        </radialGradient>
                        <radialGradient id="letter-light" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1"
                            gradientTransform="translate(270 0) scale(206 365)">
                            <stop stopColor="var(--lit-ink)"/>
                            <stop offset=".55" stopColor="var(--lit-ink)" stopOpacity=".86"/>
                            <stop offset="1" stopColor="var(--lit-ink)" stopOpacity="0"/>
                        </radialGradient>
                        <filter id="beam-soft"><feGaussianBlur stdDeviation="9"/></filter>
                    </defs>
                    {[false, true].map(lit => (
                        <g key={String(lit)} className={lit ? "pendant-light" : "cover-ink"}
                           fill={lit ? "url(#letter-light)" : "currentColor"} aria-hidden={lit}>
                            <text x="0" y="145" textLength="570" lengthAdjust="spacingAndGlyphs">Creative</text>
                            <text x="0" y="282" textLength="570" lengthAdjust="spacingAndGlyphs">Developer</text>
                        </g>
                    ))}
                    <g className="hero-pendant" aria-hidden="true">
                        <path d="M0 -150V-43" stroke="#181411" strokeWidth="3"/>
                        <rect x="-10" y="-49" width="20" height="19" rx="4" fill="url(#pendant-metal)"/>
                        <path d="M-44 -5Q-40 -35 -10 -38H10Q40 -35 44 -5Z" fill="url(#pendant-metal)"/>
                        <ellipse cy="-5" rx="44" ry="5" fill="#ab531e"/>
                        <circle cy="-3" r="9" fill="#c6a988"/>
                        <g className="pendant-light">
                            <path d="M-36 -6H36L218 310H-218Z" opacity=".42" fill="url(#pendant-beam)" filter="url(#beam-soft)"/>
                            <ellipse cy="-5" rx="42" ry="4" fill="#ffb139"/>
                            <circle cy="-3" r="10" fill="#fffce1"/>
                        </g>
                    </g>
                    <path transform="translate(17 -14)" stroke="#ff3908" strokeWidth="16" d="M593 6v34 M561 28l32 12 32-12 M571 68l22-28 22 28" />
                </svg>
            </h1>
            <img src="/assets/images/hamed-sofa.webp" width={1536} height={1024} fetchPriority="high"
                alt={fa ? "حامد عبداله‌زاده" : "Hamed Abdollahzade"}/>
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
