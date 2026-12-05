import Shell from "@/components/Shell";
import ProjectBrief from "@/components/ProjectBrief";

const title = "فرم اطلاعات پروژه طراحی وب‌سایت";
export const metadata = {title, description: "مشخصات پروژه طراحی وب‌سایت، نیازهای فنی و راه ارتباطی خود را برای بررسی اولیه توسط تیم وبینو ثبت کنید.", alternates: {canonical: "/project-brief/"}};

export default function ProjectBriefPage() {
    return <Shell crumbs={[{label: title}]}>
        <section className="brief-page">
            <h1 className="page-title">{title}</h1>
            <p>برای شروع، راه تماس و یک توضیح کوتاه دربارهٔ سایت مورد نظرتان بنویسید. بودجه و زمان راه‌اندازی اختیاری‌اند.</p>
            <ProjectBrief/>
        </section>
    </Shell>;
}
