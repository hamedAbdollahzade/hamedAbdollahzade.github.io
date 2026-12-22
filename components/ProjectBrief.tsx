"use client";

import {useState, useRef, type FormEvent} from "react";
import {FeaturePicker, useFeatures} from "./playground/Features";
import {briefSteps} from "@/data/projectBrief";
import {waLink} from "@/lib/site";

export default function ProjectBrief({embedded = false}: {embedded?: boolean}) {
    const selected = useFeatures();
    const StepHeading = embedded ? "h3" : "h2";
    const [index, setIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [copyStatus, setCopyStatus] = useState("");
    const heading = useRef<HTMLHeadingElement>(null);
    const step = briefSteps[index];
    const review = index === briefSteps.length;
    const [submitted, setSubmitted] = useState(false);
    function fieldError(label: string, kind: string, required?: boolean) {
        const value = answers[label]?.trim() ?? "";
        if (!value) return required ? "این قسمت را تکمیل کنید." : "";
        if (kind === "tel" && !/^[+۰-۹٠-٩0-9][۰-۹٠-٩0-9 ()-]*$/.test(value)) {
            return "شماره را با رقم و در صورت نیاز با پیش‌شماره وارد کنید.";
        }
        return "";
    }
    const move = (next: number) => {
        setCopyStatus("");
        setSubmitted(false);
        setIndex(next);
        requestAnimationFrame(() => { heading.current?.focus({preventScroll: true}); heading.current?.scrollIntoView({block: "start"}); });
    };
    const message = ["فرم اطلاعات پروژه طراحی وب‌سایت",
        ...(selected.length ? ["", "امکانات انتخابی", ...selected.map(item => "• " + item.fa)] : []),
        ...briefSteps.flatMap(group => {
        const lines = group.fields.flatMap(({label}) => {
            const value = answers[label]?.trim();
            return value ? [`${label}: ${value}`] : [];
        });
        return lines.length ? ["", group.title, ...lines] : [];
    })].join("\n");
    function next(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const invalid = step.fields.findIndex(({label, kind, required}) => fieldError(label, kind, required));
        if (invalid !== -1) {
            setSubmitted(true);
            document.getElementById(`brief-${index}-${invalid}`)?.focus();
            return;
        }
        move(index + 1);
    }
    return <div className="brief card" lang="fa" dir="rtl">
        <p>مرحلهٔ {(index + 1).toLocaleString("fa")} از {(briefSteps.length + 1).toLocaleString("fa")}</p>
        <progress aria-label="پیشرفت تکمیل فرم" value={index + 1} max={briefSteps.length + 1}/>
        <StepHeading ref={heading} tabIndex={-1}>{review ? "مرور پیام" : step.title}</StepHeading>
        {!review && <details open={selected.length > 0} key={`features-${index}`}><summary>امکانات پروژه ({selected.length.toLocaleString("fa")})</summary>
            <FeaturePicker locale="fa" compact/>
        </details>}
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
        </> : <form key={index} noValidate onSubmit={next}>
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
                    <label htmlFor={id}>{label}{required && " (الزامی)"}</label>
                    {kind === "long" ? <textarea {...props} rows={3}/> :
                        <input {...props} type={kind} autoComplete={kind === "tel" ? "tel" : required ? "name" : undefined}
                            dir={kind === "tel" ? "ltr" : undefined}/>}
                    {error && <span className="brief-error" id={`${id}-error`}>{error}</span>}
                </div>;
            })}
            <div className="btn-row"><button className="btn" type="submit">{index === briefSteps.length - 1 ? "مرور پیام" : "مرحله بعد"}</button>
                {index > 0 && <button className="btn btn--ghost" type="button" onClick={() => move(index - 1)}>مرحله قبل</button>}</div>
        </form>}
    </div>;
}
