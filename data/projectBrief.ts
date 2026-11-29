interface Field {
    label: string;
    kind: "text" | "long" | "tel";
    required?: boolean;
}

export const briefSteps: {title: string; fields: Field[]}[] = [
    {title: "راه ارتباطی", fields: [
        {label: "نام شما", kind: "text", required: true},
        {label: "شماره تماس", kind: "tel", required: true},
    ]},
    {title: "دربارهٔ پروژه", fields: [
        {label: "چه سایتی می‌خواهید و مهم‌ترین کار آن چیست؟", kind: "long", required: true},
        {label: "بودجهٔ حدودی", kind: "text"},
        {label: "زمان مدنظر برای راه‌اندازی", kind: "text"},
    ]},
];
