import Shell from "@/components/Shell";
import ProjectBrief from "@/components/ProjectBrief";

const title = "فرم اطلاعات پروژه طراحی وب‌سایت";
export const metadata = {title, alternates: {canonical: "/project-brief/"}};

export default function ProjectBriefPage() {
    return <Shell crumbs={[{label: title}]}>
        <section className="brief-page">
            <h1>{title}</h1>
            <p>پاسخ‌های شما مبنای طراحی، برآورد هزینه و زمان‌بندی پروژه است. اگر دربارهٔ موردی مطمئن نیستید، در بخش توضیحات بنویسید «نیاز به مشاوره دارم».</p>
            <ProjectBrief/>
        </section>
    </Shell>;
}
