import { ArrowUpRight, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Twitter } from "lucide-react";
import PolicyLinks from "./PolicyLinks";
import BackToTop from "./BackToTop";
import Brand from "./Brand";
import FooterFX from "./FooterFX";
import FooterStage from "./FooterStage";
import LocalTime from "./LocalTime";
import { FOOTER } from "./footerConfig";
import "./footer.css";

const SOCIAL_ICONS = { linkedin: Linkedin, instagram: Instagram, facebook: Facebook, Twitter: Twitter };

/** Link with the rolling-label hover (a soft pill fades in and the text rolls up). Pure CSS, so the footer stays a server component. */
function FooterLink({ href, children, ...rest }) {
  return <a href={href} {...rest} className="pgf-link"><span className="pgf-roll"><span>{children}</span><span aria-hidden="true">{children}</span></span></a>;
}

function LinkList({ title, links }) {
  return <div><h3 className="pgf-h">{title}</h3>
    <ul className="pgf-list">{links.map(item => <li key={item.id}><FooterLink href={item.href}>{item.label}</FooterLink></li>)}</ul></div>;
}

/** Light footer by default; the dark version appears automatically when the site theme is dark (html[data-theme="dark"]). */
export default function SiteFooter({ menu = [] }) {
  const visible = menu.filter(item => item.enabled !== false);
  const dropdowns = visible.filter(item => item.items?.length).slice(0, 2);
  const { cta, contact, social } = FOOTER;
  const socials = Object.entries(social).filter(([, href]) => href);
  return (
    <footer className="pgf">
      <FooterFX />
      <div className="pgf-wrap">
        <div className="pgf-top">
          <div>
            <Brand />
            <p className="pgf-lead">{cta.title}</p>
            <p className="pgf-about">{cta.text}</p>
            <div className="pgf-contact">
              {contact.email && <div className="pgf-row"><Mail size={15} /><FooterLink href={`mailto:${contact.email}`}>{contact.email}</FooterLink></div>}
              {[contact.phone, contact.phone2].filter(Boolean).map(phone => <div key={phone} className="pgf-row"><Phone size={15} /><FooterLink href={`tel:${phone.replace(/\s/g, "")}`}>{phone}</FooterLink></div>)}
            </div>
            <div><LocalTime /></div>
            <a href={cta.href} className="pgf-cta">{cta.label}<ArrowUpRight size={16} /></a>
            {socials.length > 0 && <div className="pgf-social">{socials.map(([name, href]) => { const Icon = SOCIAL_ICONS[name]; return <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={name} className="pgf-soc"><Icon size={16} /></a>; })}</div>}
          </div>
          <div className="pgf-cols">
            {visible.length > 0 && <LinkList title="EXPLORE" links={visible.slice(0, 8)} />}
            {dropdowns.map(menuItem => <LinkList key={menuItem.id} title={menuItem.label.toUpperCase()} links={menuItem.items.slice(0, 7)} />)}
          </div>
        </div>
        <div className="pgf-scene">
          <span aria-hidden="true" className="pgf-mark font-display">PIXELGENIX</span>
          <FooterStage />
        </div>
      </div>
      <PolicyLinks />
      <div className="pgf-bar">
        <div className="pgf-bar-in">
          {contact.address && <span className="pgf-addr"><MapPin size={13} /><span>{contact.address}</span></span>}
          <span className="pgf-rights">© {new Date().getFullYear()} PIXELGENIX. DESIGN · DEVELOP · DELIVER.</span>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}