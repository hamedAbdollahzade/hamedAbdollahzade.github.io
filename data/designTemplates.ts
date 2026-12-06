import type {Locale} from "@/lib/locale";

type DesignTemplate = {
    service: string;
    image: string;
    copy: Record<Locale, {title: string; description: string}>;
};

export const designTemplates: DesignTemplate[] = [
    {
        service: "website-design",
        image: "/assets/images/templates/storefront-template.webp",
        copy: {
            fa: {title: "قالب فروشگاهی", description: "صفحهٔ شروع فروشگاه با معرفی مجموعه و کارت‌های محصول."},
            en: {title: "Storefront template", description: "A shop homepage with a featured collection and product cards."},
        },
    },
    {
        service: "admin-panel-crm",
        image: "/assets/images/templates/dashboard-template.webp",
        copy: {
            fa: {title: "قالب پنل مدیریتی", description: "داشبورد مدیریت مشتریان با نمودارها و جدول خلاصهٔ وضعیت."},
            en: {title: "Management dashboard template", description: "A customer dashboard with charts and a status overview table."},
        },
    },
];
