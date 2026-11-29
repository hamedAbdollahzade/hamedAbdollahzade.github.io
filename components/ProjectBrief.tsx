"use client";

import {useState, useRef, type FormEvent} from "react";
import {briefSteps, confirmation} from "@/data/projectBrief";
import {waLink} from "@/lib/site";

export default function ProjectBrief() {
    const [index, setIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
    const [confirmed, setConfirmed] = useState(false);
    const heading = useRef<HTMLHeadingElement>(null);
    const step = briefSteps[index];
    const review = index === briefSteps.length;
    const update = (key: string, value: string | string[]) => setAnswers(old => ({...old, [key]: value}));
    const move = (next: number) => {
        setIndex(next);
        requestAnimationFrame(() => { heading.current?.focus(); heading.current?.scrollIntoView({block: "start"}); });
    };
    const message = ["فرم اطلاعات پروژه طراحی وب‌سایت", ...briefSteps.flatMap(group => {
        const lines = group.fields.flatMap(({label}) => {
            const answer = answers[label];
            const value = Array.isArray(answer) ? answer.join("، ") : answer?.trim();
            return value ? [`${label}: ${value}`] : [];
        });
        return lines.length ? ["", group.title, ...lines] : [];
    }), "", confirmation].join("\n");
    function next(event: FormEvent) {
        event.preventDefault();
        move(index + 1);
    }
    return <div className="brief card">
        <p>مرحلهٔ {(index + 1).toLocaleString("fa")} از {(briefSteps.length + 1).toLocaleString("fa")}</p>
        <progress value={index + 1} max={briefSteps.length + 1}/>
        <h2 ref={heading} tabIndex={-1}>{review ? "مرور پیام" : step.title}</h2>
        {review ? <>
            <p>پاسخ‌ها را مرور کنید. با باز کردن واتساپ، پیام آماده می‌شود و با زدن «ارسال» به دست ما می‌رسد.</p>
            <textarea aria-label="متن کامل پیام واتساپ" readOnly rows={12} value={message}/>
            <div className="btn-row"><a className="btn btn--wa" href={waLink(message)} target="_blank" rel="noopener noreferrer">باز کردن پیام در واتساپ</a>
                <button className="btn btn--ghost" onClick={() => move(index - 1)}>بازگشت و ویرایش</button></div>
        </> : <form key={index} onSubmit={next}>
            {step.fields.map(({label, kind, options, required}) => {
                const answer = answers[label] ?? "";
                if (options) {
                    const selected = Array.isArray(answer) ? answer : [answer];
                    return <fieldset key={label}><legend>{label}</legend><div className="brief-options">{options.map(option =>
                        <label key={option}><input type={kind === "single" ? "radio" : "checkbox"} name={label} checked={selected.includes(option)}
                            onChange={event => update(label, kind === "single" ? option : event.target.checked ? [...selected.filter(Boolean), option] : selected.filter(item => item !== option))}/>{option}</label>
                    )}</div></fieldset>;
                }
                const value = typeof answer === "string" ? answer : "";
                return <label className="brief-field" key={label}>{label}{required && " (الزامی)"}
                    {kind === "long" ? <textarea rows={3} value={value} onChange={e => update(label, e.target.value)}/> :
                        <input type={kind} value={value} required={required} min={kind === "number" ? 0 : undefined} onChange={e => update(label, e.target.value)}/>}
                </label>;
            })}
            {index === briefSteps.length - 1 && <label><input type="checkbox" required checked={confirmed} onChange={e => setConfirmed(e.target.checked)}/> {confirmation}</label>}
            <div className="btn-row"><button className="btn" type="submit">{index === briefSteps.length - 1 ? "مرور پیام" : "مرحله بعد"}</button>
                {index > 0 && <button className="btn btn--ghost" type="button" onClick={() => move(index - 1)}>مرحله قبل</button>}</div>
        </form>}
    </div>;
}
