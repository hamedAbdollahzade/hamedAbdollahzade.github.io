import type {Locale} from "@/lib/locale";

interface Field {
    label: string;
    kind: "text" | "long" | "tel";
    required?: boolean;
}

export function getBriefSteps(locale: Locale): {title: string; fields: Field[]}[] {
    const fa = locale === "fa";
    return [
        {title: fa ? "چه محصولی می‌خوای بسازی؟" : "What would you like to build?", fields: [
            {label: fa ? "هدفت از این پروژه چیه؟" : "Main goal", kind: "long", required: true},
        ]},
        {title: fa ? "امکانات و برنامهٔ اجرا" : "Features and planning", fields: [
            {label: fa ? "نیازهای دیگر" : "Other requirements", kind: "long"},
            {label: fa ? "بودجهٔ حدودی" : "Estimated budget", kind: "text"},
            {label: fa ? "زمان مدنظر برای راه‌اندازی" : "Target launch date", kind: "text"},
        ]},
        {title: fa ? "راه ارتباطی و مرور درخواست" : "Contact and review", fields: [
            {label: fa ? "نامت" : "Your name", kind: "text", required: true},
            {label: fa ? "شماره تماس" : "Phone number", kind: "tel", required: true},
        ]},
    ];
}
