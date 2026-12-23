import {localePath, type Locale} from "@/lib/locale";
import "./tile-menu.css";

const destinations = [
    ["#services", "خدمات", "Services"],
    ["/projects/", "نمونه‌کارها", "Portfolio"],
    ["/project-request/", "ثبت پروژه", "Start a project"],
    ["/blog/", "آموزش‌ها", "Tutorials"],
    ["/developers/", "تیم وبینو", "Our team"],
    ["/lab/", "آزمایشگاه کد", "Code lab"],
    ["/about/", "درباره ما", "About us"],
    ["#contact", "تماس با ما", "Contact us"],
] as const;

export default function TileMenu({locale}: {locale: Locale}) {
    return (
        <nav className="tile-menu" aria-label={locale === "fa" ? "دسترسی سریع" : "Quick links"}>
            {destinations.map(([path, fa, en]) => {
                const href = path.startsWith("#") ? path : localePath(locale, path);
                return <a key={path} href={href}><span aria-hidden="true"/>{locale === "fa" ? fa : en}</a>;
            })}
        </nav>
    );
}
