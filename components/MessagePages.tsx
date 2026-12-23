"use client";
import {useLayoutEffect, useRef, useState} from "react";

export default function MessagePages({message, fa}: {message: string; fa: boolean}) {
    const box = useRef<HTMLDivElement>(null);
    const [page, setPage] = useState(0);
    const [count, setCount] = useState(1);
    useLayoutEffect(() => {
        const node = box.current!;
        const measure = () => {
            const pages = Math.max(1, Math.round(node.scrollWidth / node.clientWidth));
            setCount(pages);
            setPage(current => Math.min(current, pages - 1));
        };
        const observer = new ResizeObserver(measure);
        observer.observe(node);
        document.fonts.addEventListener("loadingdone", measure);
        return () => {
            observer.disconnect();
            document.fonts.removeEventListener("loadingdone", measure);
        };
    }, [message]);
    useLayoutEffect(() => {
        const node = box.current!;
        const align = () => { node.scrollLeft = (fa ? -1 : 1) * page * node.clientWidth; };
        align();
        const observer = new ResizeObserver(align);
        observer.observe(node);
        return () => observer.disconnect();
    }, [page, fa]);
    return <>
        <div className="message-pages" ref={box}>{message}</div>
        {count > 1 && <div className="message-controls">
            <button type="button" disabled={!page} onClick={() => setPage(page - 1)}>{fa ? "صفحه قبل" : "Previous"}</button>
            <span aria-live="polite" dir="ltr">{page + 1} / {count}</span>
            <button type="button" disabled={page === count - 1} onClick={() => setPage(page + 1)}>{fa ? "صفحه بعد" : "Next"}</button>
        </div>}
    </>;
}
