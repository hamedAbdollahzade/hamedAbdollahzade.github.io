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
            <header><span className="request-kicker" dir="ltr">WEBINO / START A PROJECT</span><h1 id="request-title">{title}<span>.</span></h1><p>{fa?"از هدف، نیاز و راه ارتباطی خودتان بگویید تا مسیر طراحی و اجرا را مشخص کنیم.":"Tell us about your goal, needs and contact details so we can plan the design and build. The form is in Persian."}</p></header>
            <div className="request-page-layout"><div className="request-page-copy"><h2>{fa?"گام اول ساخت محصول شما":"Your first step"}</h2><p>{fa?"فرم را مرحله به مرحله تکمیل کنید. در پایان، متن درخواست را مرور و در پیام‌رسان انتخابی خود ارسال کنید.":"Complete the form, review the request and send it via your preferred messenger."}</p><ul>{(fa?["مشخصات و راه تماس","نیازها و نوع پروژه","زمان‌بندی و بودجه (اختیاری)"]:["Contact details","Project requirements","Timing and budget (optional)"]).map(x=><li key={x}>{x}</li>)}</ul><Link href={localePath(locale,"/#projects")}>{fa?"مشاهدهٔ نمونه‌کارها":"View selected work"} ↗</Link></div><ProjectBrief/></div>
        </section>
    </Shell>;
}
