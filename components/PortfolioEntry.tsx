import {SITE} from "@/lib/site";
import "./portfolio-entry.css";

export default function PortfolioEntry({label}: {label: string}) {
    const domain = new URL(SITE).hostname.toUpperCase();

    return (
        <div className="portfolio-entry">
            <div className="portfolio-entry-domain" dir="ltr" aria-label={domain}>
                {[...domain].map((letter, index) => (
                    <span key={index} aria-hidden="true" style={{animationDelay: `${index * 28}ms`}}>{letter}</span>
                ))}
            </div>
            <span className="portfolio-entry-status" role="status">{label}</span>
        </div>
    );
}
