"use client";

import {useSyncExternalStore} from "react";
import type {Locale} from "@/lib/locale";
import "./features.css";

export const projectTypes = [
    {id:"store", fa:"فروشگاه اینترنتی", en:"Online store"},
    {id:"business", fa:"سایت شرکتی", en:"Company website"},
    {id:"crm", fa:"پنل مدیریت و CRM", en:"Dashboard & CRM"},
    {id:"app", fa:"اپلیکیشن", en:"App"},
    {id:"ai", fa:"هوش مصنوعی", en:"AI"},
    {id:"other", fa:"سایر / هنوز نمی‌دونم", en:"Other / not sure"},
] as const;
export type ProjectType = typeof projectTypes[number]["id"];
type Feature = {id:string; fa:string; en:string};
const options: Record<ProjectType, Feature[]> = {
    store: [
        {id:"payment", fa:"درگاه پرداخت", en:"Online payments"},
        {id: "store", fa: "فروشگاه و سبد خرید", en: "Store & cart"},
        {id: "viewer", fa: "نمایش سه‌بعدی محصول", en: "3D product viewer"},
        {id: "variants", fa: "انتخاب رنگ و متریال", en: "Color & material options"},
        {id: "stock", fa: "مدیریت موجودی", en: "Inventory control"},
        {id: "sales", fa: "داشبورد فروش", en: "Sales dashboard"},
        {id: "tracking", fa: "پیگیری سفارش", en: "Order tracking"},
    ],
    business: [
        {id:"services", fa:"معرفی خدمات", en:"Services"},
        {id:"languages", fa:"چندزبانه", en:"Multiple languages"},
        {id:"contact", fa:"فرم تماس", en:"Contact form"},
        {id:"blog", fa:"وبلاگ", en:"Blog"},
        {id:"portfolio", fa:"نمونه‌کارها", en:"Portfolio"},
    ],
    crm: [
        {id:"customers", fa:"مدیریت مشتری‌ها", en:"Customers"},
        {id:"reports", fa:"گزارش‌گیری", en:"Reports"},
        {id:"roles", fa:"سطح دسترسی", en:"Roles & permissions"},
        {id:"pipeline", fa:"پیگیری فروش", en:"Sales pipeline"},
        {id:"invoices", fa:"صدور فاکتور", en:"Invoicing"},
    ],
    app: [
        {id:"login", fa:"ورود کاربران", en:"User accounts"},
        {id:"notifications", fa:"اعلان‌ها", en:"Notifications"},
        {id:"offline", fa:"کار در حالت آفلاین", en:"Offline access"},
        {id:"install", fa:"نصب روی موبایل", en:"Mobile installation"},
    ],
    ai: [
        {id:"chatbot", fa:"چت‌بات", en:"Chatbot"},
        {id:"analysis", fa:"تحلیل داده", en:"Data analysis"},
        {id:"automation", fa:"خودکارسازی کارها", en:"Workflow automation"},
        {id:"search", fa:"جست‌وجوی هوشمند", en:"Smart search"},
    ],
    other: [
        {id:"consult", fa:"مشاوره برای انتخاب مسیر", en:"Product consultation"},
        {id:"prototype", fa:"ساخت نمونهٔ اولیه", en:"Prototype"},
        {id:"integration", fa:"اتصال به سامانهٔ فعلی", en:"System integration"},
    ],
};

const key = "webino:features:v1";
let memory: string | undefined;
function read() {
    try { return localStorage.getItem(key) ?? ""; }
    catch { return memory ?? ""; }
}
function subscribe(update: () => void) {
    window.addEventListener(key, update);
    window.addEventListener("storage", update);
    return () => {
        window.removeEventListener(key, update);
        window.removeEventListener("storage", update);
    };
}
export function useFeatures(type: ProjectType = "store") {
    const ids = useSyncExternalStore(subscribe, () => memory ?? read(), () => "").split(",");
    return options[type].filter(item => ids.includes(item.id));
}

export function FeaturePicker({locale, type = "store"}: {locale: Locale; type?: ProjectType}) {
    const selected = useFeatures(type);
    const fa = locale === "fa";
    function toggle(item: Feature) {
        const ids = new Set((memory ?? read()).split(",").filter(Boolean));
        if (ids.has(item.id)) ids.delete(item.id);
        else ids.add(item.id);
        const next = [...ids].join(",");
        try { localStorage.setItem(key, next); memory = undefined; }
        catch { memory = next; }
        window.dispatchEvent(new Event(key));
    }
    return <fieldset className="lab-features">
        <legend>{fa ? "امکانات انتخابی" : "Selected features"} · {selected.length.toLocaleString(locale)}</legend>
        <p>{fa ? "هر امکانی رو که لازم داری انتخاب کن تا به متن درخواستت اضافه بشه." : "Choose features to include in your project request."}</p>
        <div>{options[type].map(item => <button key={item.id} type="button" aria-pressed={selected.includes(item)}
            onClick={() => toggle(item)}><span aria-hidden="true">{selected.includes(item) ? "✓" : "+"}</span>{item[locale]}</button>)}</div>
    </fieldset>;
}
