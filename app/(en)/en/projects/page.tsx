import ProjectsView from "@/views/ProjectsView";
import {projectsMeta} from "@/views/meta";

export const metadata = projectsMeta("en");

export default function Projects() {
    return <ProjectsView locale="en"/>;
}
