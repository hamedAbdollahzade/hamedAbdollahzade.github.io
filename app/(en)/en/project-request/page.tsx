import ProjectRequestView from "@/views/ProjectRequestView";
import {pageMeta} from "@/lib/site";
export const metadata=pageMeta({title:"Request a project | Webino",description:"Share your project goals and contact details with Webino.",path:"/project-request/",locale:"en",translated:true});
export default function Page(){return <ProjectRequestView locale="en"/>;}
