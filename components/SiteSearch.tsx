"use client";

import Link from "next/link";
import {useRouter} from "next/navigation";
import {useState} from "react";
import {ChevronIcon, SearchIcon} from "./Icons";

export interface SearchEntry {
    title: string;
    href: string;
    category: string;
    keywords?: string;
}

function normalize(text: string) {
    return text.toLowerCase().replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[\u200c\u200d]/g, " ").trim();
}

export default function SiteSearch({entries, label, empty, onNavigate}: {
    entries: SearchEntry[]; label: string; empty: string; onNavigate?: () => void;
}) {
    const router = useRouter();
    const [query, setQuery] = useState("");
    const [focused, setFocused] = useState(false);
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    const results = terms.length ? entries.filter(({title, category, keywords}) => {
        const haystack = normalize([title, category, keywords].join(" "));
        return terms.every((term) => haystack.includes(term));
    }).slice(0, 7) : [];
    const showResults = focused && terms.length > 0;
    const reset = () => { setQuery(""); setFocused(false); onNavigate?.(); };

    return (
        <form className="studio-search" role="search" onFocus={() => setFocused(true)}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
            }}
            onKeyDown={(event) => {
                if (event.key === "Escape" && showResults) {
                    event.stopPropagation();
                    event.currentTarget.querySelector("input")?.focus();
                    setFocused(false);
                }
            }}
            onSubmit={(event) => {
                event.preventDefault();
                if (!results[0]) return;
                const {href} = results[0];
                reset();
                if (href.includes("#")) window.location.assign(href);
                else router.push(href);
            }}>
            <input type="search" aria-label={label} placeholder={label} value={query} autoComplete="off"
                onChange={(event) => { setQuery(event.target.value); setFocused(true); }}/>
            <button type="submit" className="studio-search-submit" aria-label={label}><SearchIcon/></button>
            {showResults && (
                <div className="studio-search-results">
                    {results.length ? <ul>
                        {results.map(({title, href, category}) => {
                            const content = <><span><strong>{title}</strong><small>{category}</small></span><ChevronIcon/></>;
                            return <li key={href}>{href.includes("#")
                                ? <a href={href} onClick={reset}>{content}</a>
                                : <Link href={href} onClick={reset}>{content}</Link>}</li>;
                        })}
                    </ul> : <p role="status">{empty}</p>}
                </div>
            )}
        </form>
    );
}
