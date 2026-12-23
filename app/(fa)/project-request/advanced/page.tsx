import ProjectRequestView from "@/views/ProjectRequestView";
import {pageMeta} from "@/lib/site";

export const metadata = pageMeta({
    title: "درخواست پیشرفته پروژه | وبینو", description: "انتخاب امکانات و تهیه متن درخواست پروژه",
    path: "/project-request/advanced/", locale: "fa", translated: true,
});

export default function Page() {
    return <ProjectRequestView locale="fa" advanced/>;
}
