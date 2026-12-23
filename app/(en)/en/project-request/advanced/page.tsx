import ProjectRequestView from "@/views/ProjectRequestView";
import {pageMeta} from "@/lib/site";

export const metadata = pageMeta({
    title: "Advanced project request | Webino", description: "Select features and prepare a project request",
    path: "/project-request/advanced/", locale: "en", translated: true,
});

export default function Page() {
    return <ProjectRequestView locale="en" advanced/>;
}
