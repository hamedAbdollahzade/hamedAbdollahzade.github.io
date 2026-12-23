import Image from "next/image";
import Link from "next/link";
import type {Project} from "@/data/projects";
import {localePath, type Locale} from "@/lib/locale";
import {summarize} from "@/lib/site";
import {UI} from "@/lib/ui";

const outcomes: Record<string, {fa:string; en:string}> = {
    "link-crm": {fa:"پیگیری فروش، صدور فاکتور و بررسی ماندهٔ حساب مشتری در یک پنل.", en:"Track sales, invoices and customer balances in one dashboard."},
    "robot-market": {fa:"رابط خریدی که حتی بدون اینترنت روی دستگاه فروش خودکار کار می‌کنه.", en:"An offline shopping interface running on the vending machine itself."},
    wikiq: {fa:"برگزاری آزمون آنلاین و آفلاین با نمرهٔ جداگانه برای هر درس.", en:"Online and offline exams with a score breakdown for each subject."},
};

export default function ProjectCard({project, locale}: {project: Project; locale: Locale}) {
    const t = UI[locale];

    return (
        <Link className="project-card" href={localePath(locale, `/projects/${project.slug}/`)}>
            <div className={`project-media${project.imgFit === "contain" ? " project-media--contain" : ""}`}>
                <Image src={`/${project.img}`} alt="" width={720} height={540}/>
            </div>
            <h3>{project.title}</h3>
            <p>{outcomes[project.slug]?.[locale] ?? summarize(project.description, 140)}</p>
            <span className="tile-more">{t.home.viewDetails} {t.arrow}</span>
        </Link>
    );
}
