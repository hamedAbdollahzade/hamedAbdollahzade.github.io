"use client";

import Image from "next/image";
import Link from "next/link";
import {useState} from "react";
import {ChevronIcon, FolderIcon, GridIcon} from "./Icons";

export interface FeaturedProject {
    slug: string;
    title: string;
    img: string;
    tech: string[];
    href: string;
    category: string;
}

export interface ProjectGroup {
    id: string;
    title: string;
    count: number;
}

export default function FeaturedProjects({projects, groups, allLabel, groupLabel, detailsLabel}: {
    projects: FeaturedProject[];
    groups: ProjectGroup[];
    allLabel: string;
    groupLabel: string;
    detailsLabel: string;
}) {
    const [active, setActive] = useState("");
    const featured = active
        ? projects.filter(project => project.category === active).slice(0, 2)
        : groups.flatMap(group => projects.find(project => project.category === group.id) ?? []).slice(0, 2);

    return (
        <div className="studio-featured">
            <div className="studio-filters" role="group" aria-label={groupLabel}>
                {[{id: "", title: allLabel}, ...groups.filter(group => group.count > 0)].map(({id, title}) => (
                    <button className="studio-filter" key={id} type="button" aria-pressed={id === active}
                        onClick={() => setActive(id)}>
                        {id ? <FolderIcon/> : <GridIcon/>}{title}
                    </button>
                ))}
            </div>
            <div className="studio-featured-grid">
                {featured.map(project => (
                    <Link className="studio-panel studio-project" key={project.slug} href={project.href}>
                        <span className="studio-panel-head"><strong>{project.title}</strong><ChevronIcon/></span>
                        <span className="studio-project-media">
                            <Image src={`/${project.img}`} width={128} height={78} alt=""/>
                            <span className="studio-project-type"><span/>{groups.find(({id}) => id === project.category)?.title}</span>
                        </span>
                        <span className="studio-project-bottom">
                            <span className="studio-project-tags">{project.tech.slice(0, 2).map(tech => <b dir="ltr" key={tech}>{tech}</b>)}</span>
                            <span className="studio-project-details">{detailsLabel}</span>
                        </span>
                    </Link>
                ))}
            </div>
        </div>
    );
}
