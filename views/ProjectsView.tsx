"use client";

import {useState} from "react";
import ProjectCard from "@/components/ProjectCard";
import ProjectShowcase from "@/components/ProjectShowcase";
import Shell from "@/components/Shell";
import {getProjects} from "@/data/localized";
import type {Locale} from "@/lib/locale";

const categories = [
    {fa:"همه", en:"All", slugs:[]},
    {fa:"فروشگاهی", en:"Stores", slugs:["charm-arad","classic1store","zhincollection","aura-shop","beauty-store"]},
    {fa:"شرکتی و معرفی", en:"Business & portfolios", slugs:["personal-portfolio","aura-shop"]},
    {fa:"CRM و ERP", en:"CRM & ERP", slugs:["link-crm"]},
    {fa:"اپلیکیشن", en:"Apps", slugs:["tasksnap","wikiq","robot-market","beauty-store"]},
    {fa:"هوش مصنوعی", en:"AI", slugs:["beauty-store"]},
];

export default function ProjectsView({locale}: {locale: Locale}) {
    const [category, select] = useState(categories[0]);
    const title = locale === "fa" ? "همهٔ پروژه‌ها" : "All projects";
    const projects = getProjects(locale).filter(p => !category.slugs.length || category.slugs.includes(p.slug));
    return <Shell crumbs={[{label:title}]}>
        <section className="section">
            <h1 className="block-title">{title}</h1>
            <div className="btn-row" role="group" aria-label={locale === "fa" ? "نوع پروژه" : "Project type"}>
                {categories.map(c => <button key={c.en} className={category === c ? "btn" : "btn btn--ghost"}
                    aria-pressed={category === c} onClick={() => select(c)}>{c[locale]}</button>)}
            </div>
            <p role="status">{projects.length.toLocaleString(locale)} {locale === "fa" ? "پروژه" : projects.length === 1 ? "project" : "projects"}</p>
            <ProjectShowcase key={category.en} locale={locale}>
                {projects.map(project => <ProjectCard key={project.slug} project={project} locale={locale}/>)}
            </ProjectShowcase>
        </section>
    </Shell>;
}
