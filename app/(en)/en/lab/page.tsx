import CodeLab from "@/components/CodeLab";
import Shell from "@/components/Shell";
import {labMeta} from "@/views/meta";

export const metadata = labMeta("en");

export default function Lab() {
    return <Shell crumbs={[{label: "Code Lab"}]}><CodeLab fa={false}/></Shell>;
}
