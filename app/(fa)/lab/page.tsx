import CodeLab from "@/components/CodeLab";
import Shell from "@/components/Shell";
import {labMeta} from "@/views/meta";

export const metadata = labMeta("fa");

export default function Lab() {
    return <Shell crumbs={[{label: "آزمایشگاه کد"}]}><CodeLab fa={true}/></Shell>;
}
