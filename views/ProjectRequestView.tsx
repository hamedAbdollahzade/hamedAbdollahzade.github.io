import Shell from "@/components/Shell";
import ProjectBrief from "@/components/ProjectBrief";
import Link from "next/link";
import {localePath, type Locale} from "@/lib/locale";
import "./project-request.css";

export default function ProjectRequestView({locale}:{locale:Locale}) {
    const fa=locale==="fa";
    const title=fa?"درخواست پروژه":"Request a project";
    return <Shell crumbs={[{label:title}]}>
        <section className="project-request-page" aria-labelledby="request-title">
            <header><span className="request-kicker" dir="ltr">WEBINO / START A PROJECT</span><h1 id="request-title">{title}<span>.</span></h1><p>{fa?"در سه مرحله درخواستت رو آماده کن. آخر کار، متن رو مرور کن و در پیام‌رسان دلخواهت بفرست.":"Prepare your request in three steps. Review the draft, then send it yourself in your preferred messenger."}</p></header>
            <div className="request-page-layout"><div className="request-page-copy"><h2>{fa?"مسیر ساخت محصولت":"Your first step"}</h2><p>{fa?"اگه زمان یا بودجه رو مشخص نکردی، این دو قسمت رو خالی بذار.":"You can leave timing and budget blank if you’re unsure."}</p><ul>{(fa?["نوع محصول و هدف","امکانات، زمان‌بندی و بودجه","راه تماس و مرور درخواست"]:["Product and goal","Features, timing and budget","Contact and review"]).map(x=><li key={x}>{x}</li>)}</ul><Link href={localePath(locale,"/#projects")}>{fa?"مشاهدهٔ نمونه‌کارها":"View selected work"} ↗</Link></div><ProjectBrief locale={locale}/></div>
        </section>
    </Shell>;
}
