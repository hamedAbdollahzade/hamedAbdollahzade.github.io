import type {Locale} from "@/lib/locale";
import {ChevronIcon} from "./Icons";

export default function LandingHero({locale}: {locale: Locale}) {
    const fa = locale === "fa";

    return (
        <section className="landing-hero" id="intro" aria-labelledby="landing-title">
            {/* Static export uses pre-sized assets for both narrow and wide screens. */}
            <img className="landing-hero-photo" src="/assets/images/hamed-motion-1448.webp"
                srcSet="/assets/images/hamed-motion-768.webp 768w, /assets/images/hamed-motion-1080.webp 1080w, /assets/images/hamed-motion-1448.webp 1448w"
                sizes="(max-width: 700px) 100svh, 100vw" width={1448} height={1086} fetchPriority="high"
                alt={fa ? "حامد عبداله‌زاده در استودیو" : "Hamed Abdollahzade in his studio"}/>
            <h1 id="landing-title" lang="en" dir="ltr">Web &amp; Motion <span>Designer</span></h1>
            <a className="landing-scroll" href="#services">
                <span>{fa ? "برای دیدن ادامه اسکرول کنید" : "Scroll to explore"}</span>
                <span aria-hidden="true"><ChevronIcon/></span>
            </a>
        </section>
    );
}
