"use client";

import { BadgeCheck, Lock, Sparkles } from "lucide-react";
import { Avatar, AVATAR_IDS, ProfileImage } from "../Avatar";

// Floating mini cards in the style of the hero on the home page (SEO growth, Meta Ads ROI, code window, reach, website).
const SeoCard = props => <div className="acc-fc" {...props}><span className="acc-pill blue">SEO</span><small>Traffic growth</small><b>+247%</b><div className="acc-bars"><i /><i /><i /><i /><i /></div></div>;
const AdsCard = props => <div className="acc-fc" {...props}><span className="acc-pill violet">Meta Ads</span><small>Ad ROI</small><b>4.2x</b><div className="acc-meter"><i /></div></div>;
const CodeCard = props => <div className="acc-fc code" {...props}><div className="dots"><i /><i /><i /></div><small style={{ color: "#7cc3f7" }}>&lt;/&gt; index.js</small><em className="o" /><em className="b" /><em className="w" /></div>;
const ReachCard = props => <div className="acc-fc reach" {...props}><Sparkles size={15} />12.4K Reach</div>;
const WebCard = props => <div className="acc-fc web" {...props}><div className="bar"><i /><i /><i /></div><div className="pg"><i /><i style={{ width: "70%" }} /><i className="o" /></div></div>;

/** The gradient panel next to the form. "login": card collage + headline. "signup": a live profile card that fills in as the visitor types. */
export default function ArtPanel({ variant, profile = {} }) {
  const { name = "", email = "", verified = false, avatar = null } = profile;
  const initials = name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();

  if (variant === "login") return <aside className="acc-art" data-variant="login" aria-hidden="true">
    <span className="acc-chip"><i />Design · Develop · Deliver</span>
    <div className="acc-collage"><SeoCard /><AdsCard /><WebCard /><CodeCard /><ReachCard /></div>
    <div className="acc-hero-copy">
      <h2>Grow your business with <em>Pixelgenix</em>.</h2>
      <div className="acc-people"><span>{AVATAR_IDS.slice(0, 5).map(id => <Avatar key={id} id={id} size={28} />)}</span>Join the Pixelgenix community</div>
      <div className="acc-stats"><div><b>247%</b><small>Traffic growth</small></div><div><b>4.2x</b><small>Ad ROI</small></div><div><b>12K+</b><small>Leads</small></div></div>
    </div>
  </aside>;

  return <aside className="acc-art" data-variant="signup" aria-hidden="true">
    <span className="acc-chip"><i />Live preview</span>
    <div className="acc-corners"><SeoCard /><AdsCard /><CodeCard /><ReachCard /></div>
    <ProfileCard name={name} email={email} verified={verified} avatar={avatar} initials={initials} />
    <p className="acc-caption">Your profile builds as you type.</p>
  </aside>;
}

/** The card itself; also used on the welcome screen. */
export function ProfileCard({ name, email, verified, avatar, initials }) {
  return <div className="acc-profile">
    <div className="ban"><span className="tag">Preview</span></div>
    <div className="av">{avatar ? <ProfileImage student={{ avatar, name }} size={58} /> : <span className="ini">{initials || "PG"}</span>}</div>
    <div className="meta">
      <h3>{name.trim() || <><span className="sk" style={{ width: "55%", height: 14, marginTop: 0 }} /></>}</h3>
      {email
        ? <div className={`mail ${verified ? "ok" : ""}`}>{verified ? <BadgeCheck size={15} /> : <Lock size={13} />}<span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{email}</span>{verified ? " · verified" : " · only you"}</div>
        : <span className="sk" style={{ width: "75%" }} />}
      <div className="nums"><div><b>0</b><small>Courses</small></div><div><b>0</b><small>Classes</small></div><div><b>0</b><small>Certificates</small></div></div>
    </div>
  </div>;
}
