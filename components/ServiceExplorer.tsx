"use client";

import Image from "next/image";
import Link from "next/link";
import {useId, useRef, useState} from "react";
import type {KeyboardEvent} from "react";
import type {Service} from "@/data/services";
import {localePath, type Locale} from "@/lib/locale";
import {UI} from "@/lib/ui";
import {ChevronIcon, ServiceIcon} from "./Icons";

const CASES: Record<string, {image: string; project: string; label: [string, string]}> = {
    "website-design": {image: "/assets/images/charm-arad/home.webp", project: "charm-arad", label: ["فروشگاه چرم آرکادیا", "Arcadia Leather storefront"]},
    "admin-panel-crm": {image: "/assets/images/linkcrm/reports.webp", project: "link-crm", label: ["گزارش‌ها در لینک CRM", "Reporting in Link CRM"]},
    "web-app-pwa": {image: "/assets/images/robot-market/launcher/hub-desktop.webp", project: "robot-market", label: ["لانچر وب ربات مارکت", "Robot Market web launcher"]},
    "device-interface": {image: "/assets/images/robot-market/esp32/dashboard-desktop.webp", project: "robot-market", label: ["رابط دستگاه وندینگ", "Vending device interface"]},
    "ai-solutions": {image: "/assets/images/linkcrm/flow.webp", project: "link-crm", label: ["گردش کار در لینک CRM", "Workflows in Link CRM"]},
};

type ExplorerService = Pick<Service, "slug" | "title" | "short" | "deliver">;

export default function ServiceExplorer({services, locale}: {services: ExplorerService[]; locale: Locale}) {
    const [active, setActive] = useState(0);
    const tabs = useRef<Array<HTMLButtonElement | null>>([]);
    const baseId = useId();
    const t = UI[locale];
    const fa = locale === "fa";

    function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
        const last = services.length - 1;
        const next = {
            ArrowDown: index === last ? 0 : index + 1,
            ArrowUp: index === 0 ? last : index - 1,
            Home: 0,
            End: last,
        }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        setActive(next);
        tabs.current[next]?.focus();
    }

    return (
        <div className="service-explorer">
            <div className="service-explorer-tabs" role="tablist" aria-label={t.nav.services} aria-orientation="vertical">
                {services.map((service, index) => (
                    <button className="service-explorer-tab" type="button" role="tab" key={service.slug}
                        ref={node => { tabs.current[index] = node; }}
                        id={`${baseId}-tab-${index}`} aria-controls={`${baseId}-panel-${index}`} aria-selected={active === index}
                        tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={event => onKeyDown(event, index)}>
                        <span className="service-explorer-icon"><ServiceIcon slug={service.slug}/></span>
                        <span>{service.title}</span><ChevronIcon/>
                    </button>
                ))}
            </div>

            {services.map((service, index) => {
                const reference = CASES[service.slug];
                return (
                    <div className="service-explorer-panel" key={service.slug} id={`${baseId}-panel-${index}`}
                        role="tabpanel" aria-labelledby={`${baseId}-tab-${index}`} hidden={active !== index}>
                        {reference && (
                            <Link className="service-explorer-media" href={localePath(locale, `/projects/${reference.project}/`)}>
                                <Image src={reference.image} alt="" width={900} height={495}/>
                                <span>{reference.label[fa ? 0 : 1]} <span aria-hidden="true">{t.arrow}</span></span>
                            </Link>
                        )}
                        <div className="service-explorer-summary">
                            <h3>{service.title}</h3>
                            <p>{service.short}</p>
                            <ul>{service.deliver.slice(0, 2).map(item => <li key={item}>{item}</li>)}</ul>
                            <Link href={localePath(locale, `/services/${service.slug}/`)} className="landing-text-link">
                                {fa ? "جزئیات خدمات" : "Service details"} <span aria-hidden="true">{t.arrow}</span>
                            </Link>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
