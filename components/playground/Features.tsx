"use client";

import {useSyncExternalStore} from "react";
import type {Locale} from "@/lib/locale";
import "./features.css";

export const features = [
    {id: "store", fa: "فروشگاه و سبد خرید", en: "Store & cart"},
    {id: "viewer", fa: "نمایش سه‌بعدی محصول", en: "3D product viewer"},
    {id: "variants", fa: "انتخاب رنگ و متریال", en: "Color & material options"},
    {id: "stock", fa: "مدیریت موجودی", en: "Inventory control"},
    {id: "sales", fa: "داشبورد فروش", en: "Sales dashboard"},
    {id: "tracking", fa: "پیگیری سفارش", en: "Order tracking"},
] as const;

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
export function useFeatures() {
    const ids = useSyncExternalStore(subscribe, () => memory ?? read(), () => "").split(",");
    return features.filter(item => ids.includes(item.id));
}

export function FeaturePicker({locale, compact = false}: {locale: Locale; compact?: boolean}) {
    const selected = useFeatures();
    const fa = locale === "fa";
    function toggle(item: typeof features[number]) {
        const next = (selected.includes(item) ? selected.filter(x => x !== item) : [...selected, item])
            .map(x => x.id).join(",");
        try { localStorage.setItem(key, next); memory = undefined; }
        catch { memory = next; }
        window.dispatchEvent(new Event(key));
    }
    return <fieldset className="lab-features">
        <legend>{fa ? "برای سایت شما" : "For your website"} · {selected.length.toLocaleString(locale)}</legend>
        {!compact && <p>{fa ? "امکانات دلخواهتان را انتخاب کنید تا به متن درخواست پروژه اضافه شوند." : "Choose features to include in your project request."}</p>}
        <div>{features.map(item => <button key={item.id} type="button" aria-pressed={selected.includes(item)}
            onClick={() => toggle(item)}><span aria-hidden="true">{selected.includes(item) ? "✓" : "+"}</span>{item[locale]}</button>)}</div>
    </fieldset>;
}
