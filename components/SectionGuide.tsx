import Image from "next/image";
import type {Locale} from "@/lib/locale";

const poses = {
    present: {width: 294, height: 560},
    laptop: {width: 241, height: 560},
};

const guides = {
    process: {
        pose: "laptop",
        fa: "اول دربارهٔ نیازتان حرف می‌زنیم و مسیر، زمان و هزینه را با هم روشن می‌کنیم. مراحل بعدی را اینجا می‌بینید.",
        en: "We start by talking through your needs and agreeing on scope, timing and cost. Here’s what happens next.",
    },
    contact: {
        pose: "present",
        fa: "ایده‌تان را در فرم درخواست بنویسید. اگر ترجیح می‌دهید اول صحبت کنیم، از گزینه‌های گفتگو یا تماس استفاده کنید.",
        en: "Tell us about your idea in the request form. If you’d rather talk first, use the chat or call options.",
    },
} as const;

export default function SectionGuide({section, locale}: {section: keyof typeof guides; locale: Locale}) {
    const {pose, [locale]: message} = guides[section];

    return (
        <figure className="section-guide" data-pose={pose}>
            <figcaption className="section-guide-copy">
                <strong>{locale === "fa" ? "حامد" : "Hamed"}</strong>
                <p>{message}</p>
            </figcaption>
            <Image className="section-guide-character" src={`/assets/images/hamed-comic-${pose}.webp`}
                alt="" {...poses[pose]}/>
        </figure>
    );
}
