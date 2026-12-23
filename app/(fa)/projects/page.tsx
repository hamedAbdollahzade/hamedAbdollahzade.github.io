import ProjectsView from "@/views/ProjectsView";
import {projectsMeta} from "@/views/meta";

export const metadata = projectsMeta("fa");

export default function Projects() {
    return <ProjectsView locale="fa"/>;
}
