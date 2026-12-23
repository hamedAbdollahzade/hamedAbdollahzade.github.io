"use client";

import {useEffect, useState, useRef, type FormEvent} from "react";
import {FeaturePicker, projectTypes, useFeatures, type ProjectType} from "./playground/Features";
import type {Locale} from "@/lib/locale";
import {getBriefSteps} from "@/data/projectBrief";
import {advancedBrief} from "@/data/advancedBrief";
import {waLink} from "@/lib/site";

export default function ProjectBrief({advanced = false, embedded = false, locale = "fa"}: {advanced?: boolean; embedded?: boolean; locale?: Locale}) {
    const fa = locale === "fa";
    const {groups, steps} = advancedBrief(locale);
    const briefSteps = advanced ? steps : getBriefSteps(locale);
    const [choices, setChoices] = useState<Record<string, string[]>>({});
    function toggle(title: string, option: string, single: boolean) {
        setChoices(previous => {
            const values = previous[title] ?? [];
            const next = values.includes(option) ? values.filter(v => v !== option)
                : single ? [option] : [...values, option];
            return {...previous, [title]: next};
        });
    }
    const [type, setType] = useState<ProjectType | null>(null);
    const selected = useFeatures(type ?? "other");
    const product = projectTypes.find(item => item.id === type);
    const StepHeading = embedded ? "h3" : "h2";
    const [index, setIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    useEffect(() => {
        if (new URLSearchParams(window.location.search).get("type") === "store") {
            setType("store");
        }
    }, []);
    const [copyStatus, setCopyStatus] = useState("");
    const heading = useRef<HTMLHeadingElement>(null);
    const step = briefSteps[index];
    const last = index === briefSteps.length - 1;
    const [review, setReview] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    function fieldError(label: string, kind: string, required?: boolean) {
        const value = answers[label]?.trim() ?? "";
        if (!value) return required ? (fa ? "این قسمت رو پر کن." : "Complete this field.") : "";
        if (advanced && kind === "text" && !/\p{L}/u.test(value))
            return fa ? "نام خانوادگی را با حروف وارد کنید." : "Enter a family name using letters.";
        if (advanced && kind === "tel") {
            const number = value.replace(/[۰-۹٠-٩]/g, d => String(d.charCodeAt(0) & 15)).replace(/[ ()-]/g, "");
            const valid = /^(?:0|\+98|0098)9\d{9}$/.test(number)
                || (!/^(?:\+98|0098)/.test(number) && /^\+[1-9]\d{7,14}$/.test(number));
            return valid ? "" : fa ? "شماره موبایل معتبر مثل ۰۹۱۲۱۲۳۴۵۶۷ وارد کنید." : "Enter a mobile number with country code.";
        }
        if (kind === "tel" && !/^\+?[۰-۹٠-٩0-9]{7,15}$/.test(value.replace(/[ ()-]/g, ""))) {
            return fa ? "شماره رو با ۷ تا ۱۵ رقم وارد کن." : "Enter a phone number with an optional country code.";
        }
        return "";
    }
    const move = (next: number) => {
        setCopyStatus("");
        setSubmitted(false);
        setReview(false);
        setIndex(next);
        requestAnimationFrame(() => { heading.current?.focus({preventScroll: true}); heading.current?.scrollIntoView({block: "start"}); });
    };
    const message = [fa ? "درخواست پروژه" : "Project request",
        ...(product ? [(fa ? "نوع پروژه" : "Project type") + ": " + product[locale]] : []),
        ...(selected.length ? ["", fa ? "امکانات انتخابی" : "Selected features", ...selected.map(item => "• " + item[locale])] : []),
        ...(advanced ? groups.flatMap(({title}) => choices[title]?.length
            ? [title + ": " + choices[title].join(fa ? "، " : ", ")] : []) : []),
        ...briefSteps.flatMap(group => {
        const lines = group.fields.flatMap(({label}) => {
            const value = answers[label]?.trim();
            return value ? [`${label}: ${value}`] : [];
        });
        return lines.length ? ["", group.title, ...lines] : [];
    })].join("\n");
    function next(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (index === 0 && !type) {
            setSubmitted(true);
            document.getElementById("brief-type-store")?.focus();
            return;
        }
        const invalid = step.fields.findIndex(({label, kind, required}) => fieldError(label, kind, required));
        if (invalid !== -1) {
            setSubmitted(true);
            document.getElementById(`brief-${index}-${invalid}`)?.focus();
            return;
        }
        if (last) {
            setReview(true);
            requestAnimationFrame(() => { heading.current?.focus(); heading.current?.scrollIntoView({block:"start"}); });
        } else move(index + 1);
    }
    return <div className="brief card" lang={locale} dir={fa ? "rtl" : "ltr"}>
        <p>{fa ? "مرحلهٔ" : "Step"} {(index + 1).toLocaleString(locale)} {fa ? "از" : "of"} {briefSteps.length.toLocaleString(locale)}</p>
        <progress aria-label={fa ? "پیشرفت تکمیل فرم" : "Progress"} value={index + 1} max={briefSteps.length}/>
        <StepHeading ref={heading} tabIndex={-1}>{review ? (fa ? "مرور پیام" : "Review message") : step.title}</StepHeading>

        {review ? <>
            <p>{fa ? "در واتساپ متنت آماده‌ست. برای بقیهٔ پیام‌رسان‌ها، متن رو کپی کن و در گفتگو بفرست." : "WhatsApp opens with your draft. For other messengers, copy and paste it into the chat before sending."}</p>
            <textarea aria-label={fa ? "متن پیام پروژه" : "Project message"} readOnly rows={12} value={message}/>
            <button type="button" className="btn btn--ghost" onClick={async () => {
                try { await navigator.clipboard.writeText(message); setCopyStatus(fa ? "متن پیام کپی شد." : "Copied."); }
                catch { setCopyStatus(fa ? "متن بالا رو انتخاب و کپی کن." : "Select and copy the text above."); }
            }}>{fa ? "کپی متن پیام" : "Copy message"}</button>
            <span role="status">{copyStatus}</span>
            <div className="btn-row">
                <a className="btn btn--wa" href={waLink(message)} target="_blank" rel="noopener noreferrer">{fa ? "واتساپ" : "WhatsApp"}</a>
                <a className="btn" href="https://eitaa.com/77356989" target="_blank" rel="noopener noreferrer">{fa ? "ایتا" : "Eitaa"}</a>
                <a className="btn" href="https://ble.ir/h_dev365" target="_blank" rel="noopener noreferrer">{fa ? "بله" : "Bale"}</a>
                <a className="btn" href="https://rubika.ir/h_dev365" target="_blank" rel="noopener noreferrer">{fa ? "روبیکا" : "Rubika"}</a>
                <button className="btn btn--ghost" onClick={() => move(index)}>{fa ? "بازگشت و ویرایش" : "Edit"}</button></div>
        </> : <form key={index} noValidate onSubmit={next}>
            {index === 0 && <fieldset className="brief-types">
                <legend>{fa ? "نوع پروژه رو انتخاب کن" : "Choose a project type"}</legend>
                <div>{projectTypes.map(item =>
                    <label key={item.id}>
                        <input type="radio" name="project-type" required id={`brief-type-${item.id}`}
                            checked={item.id === type} onChange={() => setType(item.id)}/>
                        {item[locale]}
                    </label>
                )}</div>
                {submitted && !type && <span className="brief-error" role="alert">{fa ? "یک گزینه رو انتخاب کن." : "Choose one option."}</span>}
            </fieldset>}
            {index === 1 && type && <FeaturePicker locale={locale} type={type}/>}
            {advanced && groups.filter(group => group.step === index).map(({title, choices: options, single}) =>
                <fieldset key={title} className="lab-features request-options">
                    <legend>{title} <small>{single ? (fa ? "یک انتخاب" : "Pick one") : (fa ? "چند انتخاب" : "Pick any")}</small></legend>
                    <div>{options.map(option => {
                        const active = choices[title]?.includes(option) ?? false;
                        return <button key={option} type="button" aria-pressed={active} onClick={() => toggle(title, option, single)}>
                            <span aria-hidden="true">{active ? "✓" : "+"}</span>{option}
                        </button>;
                    })}</div>
                </fieldset>)}
            {step.fields.map(({label, kind, required}, i) => {
                const id = `brief-${index}-${i}`;
                const error = submitted ? fieldError(label, kind, required) : "";
                const props = {
                    id, required, value: answers[label] ?? "",
                    "aria-invalid": !!error,
                    "aria-describedby": error ? `${id}-error` : undefined,
                    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                        const {value} = event.currentTarget;
                        setAnswers(old => ({...old, [label]: value}));
                    },
                };
                return <div className="brief-field" key={label}>
                    <label htmlFor={id}>{label}{required ? (fa ? " (الزامی)" : " (required)") : (fa ? " (اختیاری)" : " (optional)")}</label>
                    {kind === "long" ? <textarea {...props} rows={3}/> :
                        <input {...props} type={kind} autoComplete={kind === "tel" ? "tel" : required ? (advanced ? "family-name" : "name") : undefined}
                            dir={kind === "tel" ? "ltr" : undefined}/>}
                    {error && <span className="brief-error" id={`${id}-error`}>{error}</span>}
                </div>;
            })}
            <div className="btn-row"><button className="btn" type="submit">{last ? (fa ? "مرور پیام" : "Review") : (fa ? "مرحله بعد" : "Next")}</button>
                {index > 0 && <button className="btn btn--ghost" type="button" onClick={() => move(index - 1)}>{fa ? "مرحله قبل" : "Back"}</button>}</div>
        </form>}
    </div>;
}
