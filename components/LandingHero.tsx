import Image from "next/image";
import Link from "next/link";
import type {Locale} from "@/lib/locale";
import {UI} from "@/lib/ui";

export default function LandingHero({locale}: {locale: Locale}) {
    const fa = locale === "fa";
    const t = UI[locale];

    return (
        <section className="landing-hero" id="intro" aria-labelledby="landing-title">
            <div className="landing-wrap landing-hero-inner">
                <div className="landing-hero-copy">
                    <p className="landing-eyebrow">{fa ? "استودیو طراحی و توسعهٔ وب" : "Web design and development studio"}</p>
                    <h1 id="landing-title">
                        {fa ? "از ایده تا یک " : "From an idea to a "}
                        <span>{fa ? "محصول دیجیتال" : "digital product"}</span>
                    </h1>
                    <p className="landing-hero-description">
                        {fa
                            ? "برای کسب‌وکارتان وب‌سایت، فروشگاه و نرم‌افزار اختصاصی می‌سازیم و تا انتشار و پشتیبانی همراهتان هستیم."
                            : "We build websites, storefronts and custom software for your business, from design through launch and support."}
                    </p>
                    <div className="btn-row">
                        <Link className="btn landing-primary" href="/project-brief/" hrefLang="fa">{t.requestShort}<span aria-hidden="true">{t.arrow}</span></Link>
                        <a className="btn btn--ghost landing-secondary" href="#projects">{t.nav.projects}</a>
                    </div>
                </div>

                <Image className="landing-hero-art" src="/assets/images/templates/responsive-storefront.webp"
                    alt={fa ? "پیش‌نمایش یک قالب فروشگاهی روی لپ‌تاپ و موبایل" : "Storefront template preview on a laptop and phone"}
                    width={1536} height={1024} fetchPriority="high"/>
            </div>
        </section>
    );
}
