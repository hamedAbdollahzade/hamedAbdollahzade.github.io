import Shell from "@/components/Shell";
import ProjectBrief from "@/components/ProjectBrief";
import Link from "next/link";
import {localePath, type Locale} from "@/lib/locale";
import "./project-request.css";

export default function ProjectRequestView({locale, advanced = false}: {locale: Locale; advanced?: boolean}) {
    const fa = locale === "fa";
    const title = fa ? "درخواست پروژه" : "Request a project";
    const stages = advanced
        ? (fa ? ["محصول و هدف", "طراحی و امکانات", "زمان، بودجه و پشتیبانی", "اطلاعات تماس و مرور پیام"]
            : ["Product and goals", "Design and features", "Timing, budget and support", "Contact and review"])
        : (fa ? ["نوع محصول و هدف", "امکانات، زمان‌بندی و بودجه", "راه تماس و مرور درخواست"]
            : ["Product and goal", "Features, timing and budget", "Contact and review"]);
    return <Shell crumbs={[{label:title}]}>
        <section className="project-request-page" aria-labelledby="request-title">
            <header>
                <span className="request-kicker" dir="ltr">WEBINO / START A PROJECT</span>
                <h1 id="request-title">{title}<span>.</span></h1>
                <nav className="request-modes" aria-label={fa ? "نوع فرم" : "Request mode"}>
                    <Link href={localePath(locale, "/project-request/")} aria-current={!advanced ? "page" : undefined}>{fa ? "ساده" : "Simple"}</Link>
                    <Link href={localePath(locale, "/project-request/advanced/")} aria-current={advanced ? "page" : undefined}>{fa ? "پیشرفته" : "Advanced"}</Link>
                </nav>
                <p>{advanced
                    ? (fa ? "نیازهای پروژه‌ات رو انتخاب کن. در پایان، متن آماده رو مرور کن و در پیام‌رسان دلخواهت بفرست." : "Choose what you need, review your draft and send it in your preferred messenger.")
                    : (fa ? "در سه مرحله درخواستت رو آماده کن. آخر کار، متن رو مرور کن و در پیام‌رسان دلخواهت بفرست." : "Prepare your request in three steps. Review the draft, then send it yourself in your preferred messenger.")}</p>
            </header>
            <div className="request-page-layout">
                <div className="request-page-copy">
                    <h2>{fa ? "مسیر ساخت محصولت" : "Your first step"}</h2>
                    <p>{advanced ? (fa ? "هر گزینه‌ای رو که مطمئن نیستی خالی بذار. برای حذف انتخاب، دوباره روش بزن." : "Skip anything you’re unsure about. Tap again to remove a selection.")
                        : (fa ? "اگه زمان یا بودجه رو مشخص نکردی، این دو قسمت رو خالی بذار." : "You can leave timing and budget blank if you’re unsure.")}</p>
                    <ul>{stages.map(x => <li key={x}>{x}</li>)}</ul>
                    <Link href={localePath(locale, "/#projects")}>{fa ? "مشاهدهٔ نمونه‌کارها" : "View selected work"} ↗</Link>
                </div>
                <ProjectBrief key={String(advanced)} locale={locale} advanced={advanced}/>
            </div>
        </section>
    </Shell>;
}
