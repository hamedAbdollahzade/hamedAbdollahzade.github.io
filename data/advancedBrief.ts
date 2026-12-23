import type {Locale} from "@/lib/locale";

export function advancedBrief(locale: Locale) {
    const fa = locale === "fa";
    const group = (step: number, title: string, english: string, choices: string[], translations: string[], single = false) =>
        ({step, title: fa ? title : english, choices: fa ? choices : translations, single});
    const groups = [
        group(0, "وضعیت پروژه", "Current stage",
            ["شروع از صفر","بازطراحی","توسعه محصول موجود","رفع مشکل"], ["New project","Redesign","Extend existing product","Fix issues"], true),
        group(0, "هدف‌ها", "Goals",
            ["افزایش فروش","جذب مشتری","معرفی برند","ارائه خدمات آنلاین","کاهش کار دستی","آزمایش ایده"],
            ["Grow sales","Generate leads","Build awareness","Deliver services online","Reduce manual work","Test an idea"]),
        group(0, "مخاطبان", "Audience", ["مصرف‌کنندگان","شرکت‌ها","کارکنان","نمایندگان"], ["Consumers","Businesses","Employees","Partners"]),
        group(1, "بستر اجرا", "Platforms", ["وب","اندروید","iOS","وب‌اپ نصب‌شدنی","دسکتاپ"], ["Web","Android","iOS","PWA","Desktop"]),
        group(1, "طراحی و محتوا", "Design and content",
            ["طراحی اختصاصی","هویت بصری","قالب آماده","طراحی از روی فایل موجود","تولید محتوا","انتقال اطلاعات","سئو"],
            ["Custom UI","Visual identity","Template","Implement existing design","Content creation","Data migration","SEO"]),
        group(1, "امکانات تکمیلی", "Additional features",
            ["ورود پیامکی","پنل مدیریت","رزرو نوبت","اشتراک","گفتگوی آنلاین","جست‌وجو و فیلتر","نقشه","نظرات کاربران","کد تخفیف","مدیریت ارسال","نسخه انگلیسی"],
            ["SMS login","Admin panel","Booking","Subscriptions","Live chat","Search and filters","Maps","Reviews","Discounts","Shipping","English version"]),
        group(1, "اتصال به سرویس‌ها", "Integrations",
            ["پیامک","ایمیل","حسابداری","CRM","API اختصاصی","تحلیل بازدید","درگاه بانکی"],
            ["SMS","Email","Accounting","CRM","Custom API","Analytics","Bank gateway"]),
        group(2, "راه‌اندازی و نگهداری", "Launch and maintenance",
            ["دامنه","هاست و سرور","پشتیبان‌گیری","تست و بهینه‌سازی","آموزش تیم","پشتیبانی ماهانه","تحویل سورس"],
            ["Domain","Hosting","Backups","Testing and optimization","Team training","Monthly support","Source code handover"]),
        group(2, "زمان تحویل", "Delivery",
            ["کمتر از یک ماه","۱ تا ۳ ماه","۳ تا ۶ ماه","بیش از ۶ ماه","انعطاف‌پذیر"],
            ["Under a month","1–3 months","3–6 months","Over 6 months","Flexible"], true),
        group(2, "بودجهٔ تقریبی (تومان)", "Estimated budget (tomans)",
            ["زیر ۳۰ میلیون","۳۰ تا ۷۰ میلیون","۷۰ تا ۱۵۰ میلیون","بیش از ۱۵۰ میلیون","نیاز به برآورد دارم"],
            ["Under 30M","30–70M","70–150M","Over 150M","Need an estimate"], true),
        group(2, "روش تماس ترجیحی", "Preferred contact",
            ["تماس تلفنی","واتساپ","پیامک","ایتا","بله","روبیکا"], ["Phone call","WhatsApp","SMS","Eitaa","Bale","Rubika"], true),
    ];
    const steps = [
        {title: fa ? "محصول و هدف" : "Product and goals", fields: []},
        {title: fa ? "طراحی و امکانات" : "Design and features", fields: []},
        {title: fa ? "زمان، بودجه و پشتیبانی" : "Timing, budget and support", fields: []},
        {title: fa ? "اطلاعات تماس" : "Contact details", fields: [
            {label: fa ? "نام خانوادگی" : "Family name", kind: "text", required: true},
            {label: fa ? "شماره موبایل" : "Mobile number", kind: "tel", required: true},
            {label: fa ? "توضیحات تکمیلی" : "Additional notes", kind: "long", required: false},
        ]},
    ];
    return {groups, steps};
}
