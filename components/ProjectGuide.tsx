"use client";

import {useState} from "react";
import Link from "next/link";
import Image from "next/image";
import {localePath, type Locale} from "@/lib/locale";

const paths = [
    {slug: "aura-shop", fa: ["فروش محصول", "فروشگاه اورا", "بازدیدکننده مشخصات دستگاه را می‌بیند و برای انتخاب و سفارش، مستقیم با فروشنده صحبت می‌کند."], en: ["Sell a product", "Aura Vent store", "Visitors explore the device and contact the seller for advice and ordering."]},
    {slug: "link-crm", fa: ["مدیریت مشتریان", "لینک CRM", "تیم فروش، گفتگوها و پیگیری هر مشتری را در یک پنل کنار هم می‌بیند."], en: ["Manage customers", "Link CRM", "A sales team can follow conversations and customer activity in one workspace."]},
    {slug: "robot-market", fa: ["مدیریت دستگاه‌ها", "ربات مارکت", "اپراتور حتی بدون اینترنت به دستگاه وصل می‌شود و قیمت و موجودی کالاها را تغییر می‌دهد."], en: ["Manage devices", "Robot Market", "Operators connect to a vending machine locally to update its prices and stock, even offline."]},
];

export default function ProjectGuide({locale, images}: {locale: Locale; images: Record<string,string>}) {
    const [active, setActive] = useState(0);
    const selected = paths[active];
    const fa = locale === "fa";
    return <section className="project-guide" aria-labelledby="guide-title">
        <div className="guide-controls">
            <h2 id="guide-title">{fa ? "کاربر شما چه کاری باید بتواند انجام دهد؟" : "What should your users be able to do?"}</h2>
            <div className="guide-options">{paths.map((path, i) =>
                <button key={path.slug} type="button" aria-pressed={i === active} aria-controls="guide-example" onClick={() => setActive(i)}>{path[locale][0]}</button>
            )}</div>
        </div>
        <div id="guide-example" className="guide-example">
            <Image src={`/${images[selected.slug]}`} width={800} height={450} alt={selected[locale][1]}/>
            <div aria-live="polite"><h3>{selected[locale][1]}</h3><p>{selected[locale][2]}</p>
                <Link href={localePath(locale, `/projects/${selected.slug}/`)}>{fa ? "بررسی این پروژه" : "Read the case study"}</Link>
            </div>
        </div>
    </section>;
}
