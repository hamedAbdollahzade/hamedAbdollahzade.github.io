"use client";

import {useState, useRef, type FormEvent} from "react";
import {briefSteps} from "@/data/projectBrief";
import {waLink} from "@/lib/site";

export default function ProjectBrief() {
    const [index, setIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [copyStatus, setCopyStatus] = useState("");
    const heading = useRef<HTMLHeadingElement>(null);
    const step = briefSteps[index];
    const review = index === briefSteps.length;
    const update = (key: string, value: string) => setAnswers(old => ({...old, [key]: value}));
    const move = (next: number) => {
        setCopyStatus("");
        setIndex(next);
        requestAnimationFrame(() => { heading.current?.focus(); heading.current?.scrollIntoView({block: "start"}); });
    };
    const message = ["فرم اطلاعات پروژه طراحی وب‌سایت", ...briefSteps.flatMap(group => {
        const lines = group.fields.flatMap(({label}) => {
            const value = answers[label]?.trim();
            return value ? [`${label}: ${value}`] : [];
        });
        return lines.length ? ["", group.title, ...lines] : [];
    })].join("\n");
    function next(event: FormEvent) {
        event.preventDefault();
        move(index + 1);
    }
    return <div className="brief card">
        <p>مرحلهٔ {(index + 1).toLocaleString("fa")} از {(briefSteps.length + 1).toLocaleString("fa")}</p>
        <progress value={index + 1} max={briefSteps.length + 1}/>
        <h2 ref={heading} tabIndex={-1}>{review ? "مرور پیام" : step.title}</h2>
        {review ? <>
            <p>در واتساپ متن پیام آماده است. برای سایر پیام‌رسان‌ها، متن را کپی کنید و در گفت‌وگو بچسبانید و ارسال کنید.</p>
            <textarea aria-label="متن پیام پروژه" readOnly rows={12} value={message}/>
            <button type="button" className="btn btn--ghost" onClick={async () => {
                try { await navigator.clipboard.writeText(message); setCopyStatus("متن پیام کپی شد."); }
                catch { setCopyStatus("متن کادر بالا را انتخاب و کپی کنید."); }
            }}>کپی متن پیام</button>
            <span role="status">{copyStatus}</span>
            <div className="btn-row">
                <a className="btn btn--wa" href={waLink(message)} target="_blank" rel="noopener noreferrer">واتساپ</a>
                <a className="btn" href="https://eitaa.com/77356989" target="_blank" rel="noopener noreferrer">ایتا</a>
                <a className="btn" href="https://ble.ir/h_dev365" target="_blank" rel="noopener noreferrer">بله</a>
                <a className="btn" href="https://rubika.ir/h_dev365" target="_blank" rel="noopener noreferrer">روبیکا</a>
                <button className="btn btn--ghost" onClick={() => move(index - 1)}>بازگشت و ویرایش</button></div>
        </> : <form key={index} onSubmit={next}>
            {step.fields.map(({label, kind, required}) => {
                const value = answers[label] ?? "";
                return <label className="brief-field" key={label}>{label}{required && " (الزامی)"}
                    {kind === "long" ? <textarea required={required} rows={3} value={value} onChange={e => update(label, e.target.value)}/> :
                        <input type={kind} value={value} required={required} onChange={e => update(label, e.target.value)}/>}
                </label>;
            })}
            <div className="btn-row"><button className="btn" type="submit">{index === briefSteps.length - 1 ? "مرور پیام" : "مرحله بعد"}</button>
                {index > 0 && <button className="btn btn--ghost" type="button" onClick={() => move(index - 1)}>مرحله قبل</button>}</div>
        </form>}
    </div>;
}
