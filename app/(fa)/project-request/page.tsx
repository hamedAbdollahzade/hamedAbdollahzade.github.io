import ProjectRequestView from "@/views/ProjectRequestView";
import {pageMeta} from "@/lib/site";
export const metadata=pageMeta({title:"درخواست پروژه | وبینو",description:"فرم مستقل درخواست طراحی و توسعهٔ پروژهٔ وبینو",path:"/project-request/",locale:"fa",translated:true});
export default function Page(){return <ProjectRequestView locale="fa"/>;}
