"use client";

import {useEffect, useState, useRef, type FormEvent} from "react";
import {FeaturePicker, projectTypes, useFeatures, type ProjectType} from "./playground/Features";
import type {Locale} from "@/lib/locale";
import {getBriefSteps} from "@/data/projectBrief";
import {advancedBrief} from "@/data/advancedBrief";
import MessagePages from "./MessagePages";


export default function ProjectBrief({advanced = false, embedded = false, locale = "fa"}: {advanced?: boolean; embedded?: boolean; locale?: Locale}) {
    const fa = locale === "fa";
    const {groups, steps} = advancedBrief(locale);
    const briefSteps = advanced ? steps : getBriefSteps(locale);
    type Screen = {
        title: string;
        fields: typeof briefSteps[number]["fields"];
        group?: typeof groups[number];
        features?: boolean;
    };
    const screen = (title: string): Screen => ({title, fields: []});
    const features = {...screen(fa ? "امکانات پروژه" : "Project features"), features: true};
    const contact = briefSteps[briefSteps.length - 1];
    const screens: Screen[] = [screen(fa ? "نوع پروژه" : "Project type")];
    if (advanced) {
        for (const group of groups) {
            if (group === groups.find(item => item.step === 1)) screens.push(features);
            const parts = Math.ceil(group.choices.length / 8);
            const size = Math.ceil(group.choices.length / parts);
            for (let part = 0; part < parts; part++) {
                const suffix = parts > 1 ? " (" + (part + 1) + "/" + parts + ")" : "";
                screens.push({...screen(group.title + suffix),
                    group: {...group, choices: group.choices.slice(part * size, (part + 1) * size)}});
            }
        }
    } else {
        const [goal, planning] = briefSteps;
        screens.push(goal, features,
            {title: planning.fields[0].label, fields: planning.fields.slice(0, 1)},
            {title: fa ? "بودجه و زمان" : "Budget and timing", fields: planning.fields.slice(1)});
    }
    screens.push({...contact, fields: contact.fields.slice(0, 2)});
    if (advanced) screens.push({title: contact.fields[2].label, fields: contact.fields.slice(2)});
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
    const step = screens[index];
    const last = index === screens.length - 1;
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
        requestAnimationFrame(() => { heading.current?.focus({preventScroll: true}); if (embedded) heading.current?.scrollIntoView({block: "start"}); });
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
    const [appleMobile, setAppleMobile] = useState(false);
    useEffect(() => {
        setAppleMobile(/iPhone|iPad|iPod/.test(navigator.userAgent) ||
            (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
    }, []);
    const encoded = encodeURIComponent(message);
    async function copyDraft() {
        try {
            await navigator.clipboard.writeText(message);
            setCopyStatus(fa ? "متن کامل کپی شد." : "Full message copied.");
        } catch {
            const field = document.createElement("textarea");
            field.value = message;
            field.style.cssText = "position:fixed;top:0;opacity:0";
            document.body.append(field);
            field.select();
            try {
                if (!document.execCommand("copy")) throw new Error();
                setCopyStatus(fa ? "متن کامل کپی شد." : "Full message copied.");
            } catch {
                window.prompt(fa ? "متن را انتخاب و کپی کن" : "Select and copy the message", message.replace(/\n/g, " • "));
            } finally {
                field.remove();
            }
        }
    }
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
            requestAnimationFrame(() => { heading.current?.focus(); if (embedded) heading.current?.scrollIntoView({block:"start"}); });
        } else move(index + 1);
    }
    return <div className="brief card" data-review={review || undefined} lang={locale} dir={fa ? "rtl" : "ltr"}>
        <p>{fa ? "مرحلهٔ" : "Step"} {(index + 1).toLocaleString(locale)} {fa ? "از" : "of"} {screens.length.toLocaleString(locale)}</p>
        <progress aria-label={fa ? "پیشرفت تکمیل فرم" : "Progress"} value={index + 1} max={screens.length}/>
        <StepHeading ref={heading} tabIndex={-1}>{review ? (fa ? "مرور پیام" : "Review message") : step.title}</StepHeading>

        {review ? <>
            <p className="review-tip">{fa ? "برای بله و روبیکا، متن کپی‌شده را در گفتگو بچسبان و بفرست." : "For Bale and Rubika, paste the copied draft into the chat and send it."}</p>
            {embedded ? <textarea aria-label={fa ? "متن پیام پروژه" : "Project message"} readOnly rows={12} value={message}/> : <MessagePages message={message} fa={fa}/>}
            <div className="btn-row">
                <button type="button" className="btn btn--ghost" onClick={copyDraft}>{fa ? "کپی متن پیام" : "Copy message"}</button>
                <a className="btn" href={`https://t.me/h_dev365?text=${encoded}`} target="_blank" rel="noopener noreferrer">{fa ? "تلگرام" : "Telegram"}</a>
                <a className="btn" href="https://rubika.ir/h_dev365" onClick={copyDraft} target="_blank" rel="noopener noreferrer">{fa ? "روبیکا" : "Rubika"}</a>
                <a className="btn" href="https://ble.ir/h_dev365" onClick={copyDraft} target="_blank" rel="noopener noreferrer">{fa ? "بله" : "Bale"}</a>
                <a className="btn" href={`sms:+989107902735${appleMobile ? "&" : "?"}body=${encoded}`}>{fa ? "پیامک" : "SMS"}</a>
                <button className="btn btn--ghost" onClick={() => move(index)}>{fa ? "بازگشت و ویرایش" : "Edit"}</button></div>
            <span role="status">{copyStatus}</span>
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
            {step.features && type && <FeaturePicker locale={locale} type={type}/>}
            {step.group && [step.group].map(({title, choices: options, single}) =>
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
