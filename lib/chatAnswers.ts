import {getFaq, getProjects, getServices} from "@/data/localized";
import {localePath, PROJECT_REQUEST_PATH, type Locale} from "./locale";

export type Reply = {text:string; links?:{href:string; label:string}[]};

const normalize=(text:string)=>text.toLowerCase().replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/[\u200c\s-]+/g," ").trim();

export function chatAnswer(locale:Locale, question:string):Reply {
    const fa=locale==="fa";
    const q=normalize(question);
    const link=(path:string,label:string)=>({href:localePath(locale,path),label});
    const faq=getFaq(locale);
    const estimate=link(PROJECT_REQUEST_PATH,fa?"درخواست برآورد":"Request a quote");
    if(/پرداخت|قسط|اقساط|pay(ment)?s?\b/.test(q)) return {text:faq[3][1],links:[estimate]};
    if(/زمان|چند روز|چند هفته|طول می|مدت|timeline|how long|delivery time/.test(q)) return {text:faq[1][1],links:[estimate]};
    if(/پشتیبانی|گارانتی|support/.test(q)) return {text:faq[4][1]};
    if(/مالکیت|کد منبع|ownership|source code/.test(q)) return {text:faq[5][1]};
    const consultation=faq[2][1].replace(/^(نه، |No\. )/,"");
    if(/مشاوره|consultation/.test(q)) return {text:consultation,links:[estimate]};
    if(/هزینه|قیمت|تعرفه|چقدر|چنده|چند تومن|تومان|چقدره|خرج|بودجه|برآورد|رایگان|cost|pric|budget|quote|how much|consult|free/.test(q)){
        return {text:[faq[0][1],consultation,faq[3][1]].join("\n"),links:[estimate]};
    }
    const projects=getProjects(locale);
    const project=projects.find(p=>q.includes(normalize(p.slug))||q.includes(normalize(p.title.split(/[؛:]/)[0])));
    if(project) return {text:project.description,links:[link('/projects/'+project.slug+'/',project.title)]};
    if(/پروژه|نمونه|کارهای|portfolio|projects?|examples?|previous work/.test(q)){
        const slugs=/فروشگاه|shop|store/.test(q)?["charm-arad","classic1store","aura-shop"]:
            /اپلیکیشن|app/.test(q)?["tasksnap","wikiq","robot-market"]:["aura-shop","link-crm","tasksnap"];
        return {text:fa?"این نمونه‌ها رو ببین. توی صفحهٔ هر پروژه می‌تونی جزئیاتش رو بخونی.":"Explore these case studies for details of each build.",
            links:[...projects.filter(p=>slugs.includes(p.slug)).map(p=>link('/projects/'+p.slug+'/',p.title)),link('/projects/',fa?"همهٔ پروژه‌ها":"All projects")]};
    }
    const services=getServices(locale);
    const topics:Record<string,RegExp>={
        "ai-solutions":/هوش مصنوعی|چت بات|اتوماسیون|\bai\b|chatbot/,
        "admin-panel-crm":/پنل|مدیریت|crm|erp|dashboard/,
        "web-app-pwa":/اپلیکیشن|وب اپ|pwa|app/,
        "device-interface":/دستگاه|سخت افزار|hardware|device/,
        "website-design":/سایت|فروشگاه|website|store|shop/
    };
    const service=services.find(s=>topics[s.slug]?.test(q));
    if(service) return {text:service.short,links:[link('/services/'+service.slug+'/',service.title),estimate]};
    if(/خدمات|سرویس|چه کار|چیکار|services?|what do you do/.test(q)){
        return {text:fa?"روی این خدمات کار می‌کنیم. برای دیدن جزئیات، یک مورد رو انتخاب کن.":"Choose a service to see what’s included.",
            links:services.map(s=>link('/services/'+s.slug+'/',s.title))};
    }
    return {text:fa?"می‌تونم دربارهٔ خدمات، برآورد هزینه، زمان تحویل و نمونه‌کارها راهنمایی‌ات کنم. مثلاً بپرس «نمونه‌کار فروشگاهی دارید؟»":"I can help with services, quotes, delivery and projects. Try “Can I see examples of online stores?”"};
}
