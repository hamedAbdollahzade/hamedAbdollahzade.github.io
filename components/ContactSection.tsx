import Image from "next/image";
import Link from "next/link";
import {getBrand} from "@/data/localized";
import {localePath, PROJECT_REQUEST_PATH, type Locale} from "@/lib/locale";
import {waLink} from "@/lib/site";
import {UI} from "@/lib/ui";
import {ChatIcon, FolderIcon, MailIcon, PhoneIcon, WhatsAppIcon} from "./Icons";
import OpenChat from "./OpenChat";
import OfficeMap from "./OfficeMap";
import "./contact-section.css";

export default function ContactSection({locale}: {locale: Locale}) {
 const fa=locale==="fa",t=UI[locale],brand=getBrand(locale);
 return <section className="section landing-contact contact-section" id="contact" aria-labelledby="contact-title" data-reveal>
  <header className="landing-section-head contact-heading">
   <div>
    <div className="ab-section-eyebrow" dir="ltr">09 / LET’S BUILD <span>●</span></div>
    <h2 id="contact-title">{fa ? "ایده‌ات رو به واقعیت تبدیل کنیم" : "Let’s bring your idea to life"}</h2>
    <p>{fa ? "از اولین گفتگو تا انتشار محصول کنارت هستیم. جزئیات پروژه رو بفرست یا با یک مشاورهٔ رایگان شروع کن." : "We’re here from the first conversation through launch. Share your brief or start with a free consultation."}</p>
   </div>
   <Image className="contact-robot" src="/assets/images/ab/galaxy-contact.webp" alt="" width={627} height={627}/>
  </header>
  <div className="contact-actions">
   <Link className="btn" href={localePath(locale,PROJECT_REQUEST_PATH)}><FolderIcon/>{fa ? "شروع پروژه" : "Start a project"} ↗</Link>
   <OpenChat className="btn btn--ghost"><ChatIcon/>{fa ? "مشاورهٔ رایگان" : "Free consultation"}</OpenChat>
  </div>
  <div className="contact-links">
   <a href={waLink(t.chat.defaultWa)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon/>{t.footer.whatsapp}</a>
   <a href={`tel:${brand.phone}`}><PhoneIcon/>{t.home.callPhone}</a>
   <a href={`mailto:${brand.email}`}><MailIcon/>{fa ? "ایمیل" : "Email"}</a>
  </div>
  <OfficeMap fa={fa}/>
 </section>;
}
