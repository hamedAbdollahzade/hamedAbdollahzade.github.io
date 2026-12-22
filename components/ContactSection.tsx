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
  <header className="landing-section-head contact-heading"><div><div className="ab-section-eyebrow" dir="ltr">LET'S CONNECT <span>●</span></div><h2 id="contact-title">{t.contactUs}</h2><p>{fa?"برای مشاوره، شروع پروژه یا پرسیدن سؤال، راه ارتباطی دلخواهت را انتخاب کن.":"Choose the way you prefer to get in touch, ask a question or start a project."}</p></div></header>
  <div className="contact-actions">
   <Link className="contact-action contact-action--primary" href={localePath(locale,PROJECT_REQUEST_PATH)}><span className="contact-action-top"><FolderIcon/><span aria-hidden="true">↗</span></span><span><strong>{t.requestShort}</strong><small>{fa?"ثبت جزئیات پروژه":"Share project details"}</small></span></Link>
   <OpenChat className="contact-action"><span className="contact-action-top"><ChatIcon/><span aria-hidden="true">↗</span></span><span><strong>{t.home.startChat}</strong><small>{fa?"گفتگو در همین سایت":"Chat on this website"}</small></span></OpenChat>
   <a className="contact-action" href={waLink(t.chat.defaultWa)} target="_blank" rel="noopener noreferrer"><span className="contact-action-top"><WhatsAppIcon/><span aria-hidden="true">↗</span></span><span><strong>{t.footer.whatsapp}</strong><small>{fa?"پیام مستقیم":"Direct message"}</small></span></a>
   <a className="contact-action" href={`tel:${brand.phone}`}><span className="contact-action-top"><PhoneIcon/><span aria-hidden="true">↗</span></span><span><strong>{t.home.callPhone}</strong><small dir="ltr">{brand.phoneDisplay}</small></span></a>
  </div>
  <div className="contact-email"><span className="contact-email-label"><MailIcon/><span>{fa?"ایمیل":"Email"}</span></span><a href={`mailto:${brand.email}`} dir="ltr">{brand.email}</a></div>
  <OfficeMap fa={fa}/>
 </section>;
}
