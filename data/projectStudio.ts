import type {Locale} from "@/lib/locale";

export const studioProjects = {
    store: {
        fa: "فروشگاه", en: "Storefront", slug: "charm-arad", name: "ARCADIA",
        headline: {fa: "خرید برای هر روز", en: "Made for every day"},
        navigation: {fa: "محصولات   ·   درباره ما", en: "Shop   ·   About"},
        features: [
            {fa: "خرید آنلاین", en: "Online checkout", action: {fa: "افزودن به سبد", en: "Add to cart"}},
            {fa: "سفارش واتساپ", en: "WhatsApp orders", action: {fa: "سفارش در واتساپ", en: "Order on WhatsApp"}},
            {fa: "کاتالوگ محصول", en: "Product catalog", action: {fa: "مشاهدهٔ محصول", en: "View product"}},
        ],
    },
    portfolio: {
        fa: "سایت شخصی", en: "Portfolio", slug: "personal-portfolio", name: "STUDIO",
        headline: {fa: "کارهای منتخب من", en: "Selected work"},
        navigation: {fa: "نمونه‌کار   ·   تماس", en: "Work   ·   Contact"},
        features: [
            {fa: "گالری نمونه‌کارها", en: "Project gallery", action: {fa: "دیدن پروژه", en: "View project"}},
            {fa: "فرم تماس", en: "Contact form", action: {fa: "ارسال پیام", en: "Send a message"}},
            {fa: "دانلود رزومه", en: "Résumé download", action: {fa: "دریافت رزومه", en: "Download résumé"}},
        ],
    },
    dashboard: {
        fa: "داشبورد", en: "Dashboard", slug: "link-crm", name: "WORKSPACE",
        headline: {fa: "نمای کلی تیم", en: "Team overview"},
        navigation: {fa: "مدیریت   ·   حساب کاربری", en: "Workspace   ·   Account"},
        features: [
            {fa: "گزارش‌ها و نمودار", en: "Reports and charts", action: {fa: "نمایش گزارش", en: "View report"}},
            {fa: "مدیریت سفارش‌ها", en: "Order management", action: {fa: "همهٔ سفارش‌ها", en: "All orders"}},
            {fa: "پیگیری کارهای تیم", en: "Task tracking", action: {fa: "برد وظایف", en: "Task board"}},
        ],
    },
} as const;

export const studioPalettes = {
    copper: {fa: "مسی", en: "Copper", accent: "#b45636", surface: "#f8e9dc", ink: "#3d211b", soft: "#eac9b5"},
    olive: {fa: "زیتونی", en: "Olive", accent: "#52623d", surface: "#f0f3e8", ink: "#222d1b", soft: "#d0dabc"},
    indigo: {fa: "نیلی", en: "Indigo", accent: "#5662a7", surface: "#eef0fb", ink: "#24294c", soft: "#cfd5f3"},
} as const;

export const studioMotions = {
    slide: {fa: "لغزشی", en: "Slide"},
    fade: {fa: "محو شدن", en: "Fade"},
    still: {fa: "ثابت", en: "Still"},
} as const;

export const studioDensities = {
    roomy: {fa: "باز و خلوت", en: "Spacious"},
    compact: {fa: "فشرده", en: "Compact"},
} as const;

export const STUDIO_FEATURES = [0, 1, 2] as const;

export type StudioSelection = {
    project: keyof typeof studioProjects;
    palette: keyof typeof studioPalettes;
    motion: keyof typeof studioMotions;
    brand: string;
    headline: string;
    accent: string;
    feature: typeof STUDIO_FEATURES[number];
    density: keyof typeof studioDensities;
};

export function studioPreview(selection: StudioSelection, locale: Locale) {
    const design = studioProjects[selection.project];
    const colors = studioPalettes[selection.palette];
    const accent = /^#[0-9a-f]{6}$/i.test(selection.accent) ? selection.accent : colors.accent;
    const rgb = [1, 3, 5].map(offset => {
        const channel = parseInt(accent.slice(offset, offset + 2), 16) / 255;
        return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4;
    });
    const luminance = .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];

    return {
        ...colors,
        accent,
        onAccent: luminance > .18 ? "#120d0b" : "#ffffff",
        brand: selection.brand.trim() || design.name,
        headline: selection.headline.trim() || design.headline[locale],
        feature: design.features[selection.feature][locale],
        action: design.features[selection.feature].action[locale],
        navigation: design.navigation[locale],
    };
}

const studioItems = {
    store: {fa: ["کیف روزمره", "کیف دستی", "کیف سفر"], en: ["Everyday bag", "Handbag", "Travel bag"]},
    portfolio: {fa: ["هویت بصری", "طراحی وب", "موشن"], en: ["Identity", "Web design", "Motion"]},
    orders: {fa: ["سفارش ۱۰۴", "سفارش ۱۰۵", "سفارش ۱۰۶"], en: ["Order 104", "Order 105", "Order 106"]},
    tasks: {fa: ["در انتظار", "در حال انجام", "انجام شد"], en: ["To do", "In progress", "Done"]},
} as const;

export function studioSampleItems({project, feature}: StudioSelection, locale: Locale) {
    return studioItems[project === "dashboard" ? (feature === 1 ? "orders" : "tasks") : project][locale];
}

export function describeStudioSelection(selection: StudioSelection, locale: Locale) {
    const {project, palette, motion, density, feature, brand, headline, accent} = selection;
    const fa = locale === "fa";
    return [
        studioProjects[project][locale],
        studioPalettes[palette][locale],
        accent && (fa ? `رنگ برند ${accent}` : `Brand color ${accent}`),
        studioMotions[motion][locale],
        studioProjects[project].features[feature][locale],
        studioDensities[density][locale],
        brand.trim() && (fa ? `برند «${brand.trim()}»` : `Brand “${brand.trim()}”`),
        headline.trim() && (fa ? `تیتر «${headline.trim()}»` : `Headline “${headline.trim()}”`),
    ].filter(Boolean).join(" · ");
}
