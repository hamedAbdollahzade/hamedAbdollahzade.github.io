
import ProjectBrief from "@/components/ProjectBrief";
import Link from "next/link";
import {localePath, type Locale} from "@/lib/locale";
import "./project-request.css";

export default function ProjectRequestView({locale, advanced = false}: {locale: Locale; advanced?: boolean}) {
    const fa = locale === "fa";
    const title = fa ? "درخواست پروژه" : "Request a project";
    return <main className="request-screen" id="main-content">
        <section className="project-request-page" aria-labelledby="request-title">
            <header>
                <Link href={localePath(locale, "/")}>{fa ? "خانه" : "Home"} ↗</Link>
                <h1 id="request-title">{title}</h1>
                <nav className="request-modes" aria-label={fa ? "نوع فرم" : "Request mode"}>
                    <Link href={localePath(locale, "/project-request/")} aria-current={!advanced ? "page" : undefined}>{fa ? "ساده" : "Simple"}</Link>
                    <Link href={localePath(locale, "/project-request/advanced/")} aria-current={advanced ? "page" : undefined}>{fa ? "پیشرفته" : "Advanced"}</Link>
                </nav>
            </header>
            <ProjectBrief key={String(advanced)} locale={locale} advanced={advanced}/>
        </section>
    </main>;
}
