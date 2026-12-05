/* Developers of the team. Add one object per member; each gets a /developers/<slug>/ page. */

import {SKILLS, TIMELINE} from "./about";
import type {SkillGroup, TimelineEntry} from "./about";

export interface Developer {
    slug: string;
    name: string;
    nameEn: string;
    role: string;
    photo?: string;
    bio: string;
    skills: string[];
    links: {label: string; url: string}[];
    skillGroups?: SkillGroup[];
    timeline?: TimelineEntry[];
    mentors?: {name: string; role: string; text: string; url?: string; linkLabel?: string}[];
}

export const DEVELOPERS: Developer[] = [
    {
        slug: "hamed-abdollahzade",
        name: "حامد عبداله زاده",
        nameEn: "Hamed Abdollahzade",
        role: "مؤسس · توسعه‌دهنده فرانت‌اند",
        photo: "assets/images/hamed-abdollahzade.jpg",
        bio: "توسعه‌دهنده فرانت‌اند در سطح میدلول؛ تجربه‌ام از پنل‌های سازمانی CRM و ERP تا رابط‌های کاربری دستگاه‌های وندینگ را در بر می‌گیرد. با React، Next.js، TypeScript و Vue کار می‌کنم و تمرکزم این روزها روی برنامه‌های آفلاین، PWA و ارتباط رابط کاربری با سخت‌افزار است. بخش مهمی از مسیر یادگیری‌ام را در دوره‌ی فراوین گذرانده‌ام و از اساتیدی مثل مجتبی قاسم‌زاده تهرانی و عرفان تقی‌نیا چیزهای زیادی یاد گرفته‌ام.",
        skills: ["React", "Next.js", "TypeScript", "Vue", "Redux Toolkit", "PWA", "REST API", "WebSocket"],
        links: [
            {label: "GitHub", url: "https://github.com/hamedAbdollahzade"},
            {label: "LinkedIn", url: "https://www.linkedin.com/in/hamed-abdollahzade"},
        ],
        skillGroups: SKILLS,
        timeline: TIMELINE,
        mentors: [
            {
                name: "مجتبی قاسم‌زاده تهرانی",
                role: "مدرس دوره‌ی جامع فرانت‌اند · فراوین",
                text: "کارشناسی ارشد نرم‌افزار از دانشگاه فردوسی، مربی و عضو هیئت علمی فراوین، مؤسس EcmaScript.ir و عضو تیم توسعه‌ی ویراستی، نسیم رضوان و گپ. دوره‌ی جامع فرانت‌اند او با بیش از ۶۰ ساعت ویدئوی آموزشی را رایگان در اختیار همه گذاشته است.",
                url: "https://ecmascript.ir/",
                linkLabel: "EcmaScript.ir",
            },
            {
                name: "عرفان تقی‌نیا",
                role: "مدرس در فراوین · Senior Software Engineer",
                text: "مهندس نرم‌افزار ارشد با تمرکز روی Go، Python و TypeScript. در گیت‌هاب مجموعه‌هایی مثل Clean_Code_QA، Golang_QA و JS_IS_FUN را منتشر کرده و شعارش این است: کنجکاو بمان، یاد بگیر و به دیگران کمک کن.",
            },
        ],
    },
    {
        slug: "mohammad-ghorbani",
        name: "محمد قربانی",
        nameEn: "Mohammad Ghorbani",
        role: "توسعه‌دهنده فرانت‌اند و اپلیکیشن",
        bio: "محمد قربانی رابط‌های وب فارسی و اپلیکیشن اندروید می‌سازد. نمونه‌کارهای او شامل فروشگاه آزمایشی بیوتی استور با Next.js، پورتفولیوی دوزبانه و برنامه‌ریز اندرویدی TaskSnap با Flutter و Kotlin است.",
        skills: ["Frontend", "Next.js", "Flutter", "Kotlin", "SQLite", "RTL UI"],
        links: [],
    },
    {
        slug: "yusef-mehdizadeh",
        name: "یوسف مهدی‌زاده",
        nameEn: "Yusef Mehdizadeh",
        role: "توسعه‌دهنده فرانت‌اند · React و Vue",
        bio: "یوسف مهدی‌زاده توسعه‌دهندهٔ فرانت‌اند در مشهد است و با React، Vue، Next.js و Nuxt.js کار می‌کند. تجربهٔ او شامل توسعهٔ رابط در لینک CRM، همکاری روی وب‌سایت‌های Visai و Launching Max و ساخت پنل‌های مدیریت و کاربری است. او کارشناسی مهندسی مکانیک از دانشگاه آزاد اسلامی مشهد دارد.",
        skills: ["React", "Vue.js", "JavaScript", "Next.js", "Nuxt.js", "HTML & CSS", "Git", "Material UI", "Responsive Design"],
        links: [
            {label: "LinkedIn", url: "https://www.linkedin.com/in/yusefmz"},
            {label: "Visai", url: "https://visai.org/"},
            {label: "Launching Max", url: "https://launchingmax.com/"},
            {label: "جویاکار", url: "https://jooiakar.com/"},
        ],
        timeline: [
            {kind: "work", period: "خرداد ۱۴۰۳ تا فروردین ۱۴۰۵", role: "توسعه‌دهنده فرانت‌اند", org: "Link CRM", text: "توسعهٔ فرانت‌اند در تیم لینک CRM.", tags: []},
            {kind: "work", period: "تیر ۱۴۰۲ تا اردیبهشت ۱۴۰۳", role: "توسعه‌دهنده فرانت‌اند", org: "Launching Max", text: "همکاری در ساخت سایت Visai با Next.js و سایت Launching Max با Nuxt.js.", tags: ["Next.js", "Nuxt.js"]},
            {kind: "work", period: "آذر ۱۴۰۰ تا اردیبهشت ۱۴۰۱", role: "توسعه‌دهنده فرانت‌اند", org: "اوستاجو", text: "ساخت رابط سایت با React در همکاری با توسعه‌دهندهٔ بک‌اند.", tags: ["React"]},
            {kind: "work", period: "خرداد تا آبان ۱۴۰۰", role: "بازطراحی رابط وب", org: "جویاکار", text: "به‌روزرسانی صفحهٔ اصلی، فهرست استخدام، بخش نیروی کار و جزئیات آگهی.", tags: ["JavaScript", "HTML", "CSS"]},
            {kind: "work", period: "خرداد تا مهر ۱۴۰۰", role: "توسعه‌دهنده فرانت‌اند", org: "رساسازه", text: "ساخت رابط ثبت‌نام، پنل مدیریت و پنل کاربران.", tags: ["React", "Material UI"]},
            {kind: "education", period: "۱۳۹۷ تا ۱۴۰۳", role: "کارشناسی مهندسی مکانیک", org: "دانشگاه آزاد اسلامی مشهد", text: "", tags: []},
        ],
    },
];
