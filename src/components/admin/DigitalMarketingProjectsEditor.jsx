"use client";

import { useEffect, useState } from "react";
import { Activity, ArrowDown, ArrowUp, Briefcase, Building2, Camera, Car, Check, ChevronDown, Clapperboard, Code2, Dumbbell, Factory, FolderKanban, GraduationCap, HeartPulse, Hotel, ImagePlus, Landmark, Laptop, Leaf, MapPin, Pencil, Plane, Plus, Scale, ShieldCheck, ShoppingBag, Sparkles, Store, Stethoscope, Save, Trash2, Utensils, Users, X } from "lucide-react";
import MediaField from "./MediaField";
import { uid } from "./pageBuilder";

const input = "mt-1.5 w-full rounded-xl border border-pg-primary/15 bg-white px-3 py-2.5 text-xs text-pg-primary outline-none transition placeholder:text-pg-muted focus:border-pg-secondary focus:ring-4 focus:ring-pg-secondary/10";
const labelClass = "block text-[10px] font-semibold text-pg-muted";
const ICON_OPTIONS = [
  ["ShoppingBag", "E-commerce"], ["Store", "Store"], ["Building2", "Building / Real estate"],
  ["HeartPulse", "Healthcare"], ["Stethoscope", "Medical"], ["GraduationCap", "Education"],
  ["Utensils", "Food & beverage"], ["Code2", "Technology"], ["Laptop", "Software"],
  ["Sparkles", "Fashion / lifestyle"], ["Plane", "Travel"], ["Hotel", "Hospitality"],
  ["Factory", "Manufacturing"], ["Landmark", "Finance"], ["Scale", "Legal"],
  ["Car", "Automotive"], ["Dumbbell", "Fitness"], ["Camera", "Photography"],
  ["Leaf", "Nature / sustainability"], ["Users", "Community / people"], ["Briefcase", "Professional services"],
  ["MapPin", "Local business"], ["Activity", "General / other"], ["ShieldCheck", "Security"],
];
const INDUSTRY_ICON_COMPONENTS = { Activity, Briefcase, Building2, Camera, Car, Code2, Dumbbell, Factory, GraduationCap, HeartPulse, Hotel, Landmark, Laptop, Leaf, MapPin, Plane, Scale, ShieldCheck, ShoppingBag, Sparkles, Store, Stethoscope, Utensils, Users };
const defaultCategories = [
  ["E-commerce", "ShoppingBag"], ["B2B / SaaS", "Code2"], ["Local Business", "MapPin"],
  ["Healthcare", "HeartPulse"], ["Education", "GraduationCap"], ["Real Estate", "Building2"],
  ["Food & Beverage", "Utensils"], ["Fashion & Lifestyle", "Sparkles"], ["Hospitality", "Hotel"],
  ["IT & Software", "Laptop"], ["Other", "Activity"],
].map(([name, icon], index) => ({ id: `industry-${index}`, name, icon, showOnWebsite: true }));
const defaultPackages = [
  { id: "starter", name: "Starter", audience: "For local businesses getting started", price: "₹7,999", note: "per month", features: ["Basic on-page SEO foundation", "8 social posts per month", "Google Ads account review / setup", "Monthly performance summary"], featured: false },
  { id: "growth", name: "Growth", audience: "For teams ready to build momentum", price: "₹14,999", note: "per month", features: ["Advanced SEO improvements", "15 social posts per month", "Google & Meta campaign management", "Lead funnel recommendations", "Fortnightly performance review"], featured: false },
  { id: "professional", name: "Professional", audience: "For brands scaling multiple channels", price: "₹24,999", note: "per month", features: ["SEO strategy & content support", "30 social posts + short-form content", "Google, Meta & remarketing campaigns", "Creative and video support", "Detailed reporting & account lead"], featured: true },
  { id: "enterprise", name: "Enterprise", audience: "For complex or multi-location teams", price: "₹49,999", note: "per month", features: ["Custom omnichannel roadmap", "Multi-platform campaign execution", "Dedicated senior account lead", "Extended creative production support", "Executive reporting & consulting"], featured: false },
];
const blankMedia = () => ({ kind: "image", source: "url", url: "" });
const emptyProject = () => ({
  id: uid(), title: "", client: "", category: "E-commerce", tags: [], summary: "", description: "", liveUrl: "",
  metrics: [{ value: "", label: "" }, { value: "", label: "" }], media: [], featured: false,
});

function ProjectFields({ project, onChange, token, categories = defaultCategories }) {
  const [tagText, setTagText] = useState((project.tags || []).join(", "));
  useEffect(() => { setTagText((project.tags || []).join(", ")); }, [project.id]);
  const patch = values => onChange({ ...project, ...values });
  const updateMetric = (index, key, value) => {
    const metrics = [...(project.metrics || [])];
    metrics[index] = { ...(metrics[index] || { value: "", label: "" }), [key]: value };
    patch({ metrics });
  };
  const updateMedia = (index, media) => patch({ media: (project.media || []).map((item, itemIndex) => itemIndex === index ? media : item) });
  const removeMedia = index => patch({ media: (project.media || []).filter((_, itemIndex) => itemIndex !== index) });
  return <div className="space-y-4">
    <div className="grid gap-3 sm:grid-cols-2">
      <label className={labelClass}>Project title <span className="text-red-500">*</span><input required value={project.title || ""} onChange={event => patch({ title: event.target.value })} placeholder="e.g. E-commerce growth campaign" className={input} maxLength={140} /></label>
      <label className={labelClass}>Client / brand name<input value={project.client || ""} onChange={event => patch({ client: event.target.value })} placeholder="Brand or client (optional)" className={input} maxLength={120} /></label>
      <label className={labelClass}>Industry / category<select value={project.category || categories[0]?.name || "Other"} onChange={event => patch({ category: event.target.value })} className={input}>{project.category && !categories.some(category => category.name === project.category) && <option value={project.category}>{project.category}</option>}{categories.map(category => <option key={category.id || category.name} value={category.name}>{category.name}</option>)}</select></label>
      <label className={labelClass}>Project website / case-study link<input type="url" value={project.liveUrl || ""} onChange={event => patch({ liveUrl: event.target.value })} placeholder="https://example.com" className={input} /></label>
    </div>
    <label className={labelClass}>Services / tags <span className="font-normal text-pg-muted">(comma separated)</span><input value={tagText} onChange={event => setTagText(event.target.value)} onBlur={() => patch({ tags: tagText.split(",").map(tag => tag.trim()).filter(Boolean).slice(0, 10) })} placeholder="SEO, Meta Ads, Conversion Optimization" className={input} /></label>
    <label className={labelClass}>Short project summary<textarea rows={2} value={project.summary || ""} onChange={event => patch({ summary: event.target.value })} placeholder="A clear, concise overview shown on the project card." className={`${input} resize-y leading-6`} maxLength={500} /></label>
    <label className={labelClass}>Project details / work delivered<textarea rows={4} value={project.description || ""} onChange={event => patch({ description: event.target.value })} placeholder="Explain the challenge, strategy, channels used and the work delivered. Avoid publishing unverified results." className={`${input} resize-y leading-6`} maxLength={3000} /></label>
    <div>
      <div className="mb-2 flex items-center justify-between"><p className="text-[10px] font-bold text-pg-ink">Outcome metrics <span className="font-normal text-pg-muted">(optional, up to 2)</span></p></div>
      <div className="grid gap-3 sm:grid-cols-2">{[0, 1].map(index => <div key={index} className="grid grid-cols-[.7fr_1.3fr] gap-2 rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-3"><label className={labelClass}>Value<input value={project.metrics?.[index]?.value || ""} onChange={event => updateMetric(index, "value", event.target.value)} placeholder="e.g. +32%" className={input} maxLength={40} /></label><label className={labelClass}>Label<input value={project.metrics?.[index]?.label || ""} onChange={event => updateMetric(index, "label", event.target.value)} placeholder="e.g. Qualified leads" className={input} maxLength={80} /></label></div>)}</div>
    </div>
    <section className="rounded-2xl border border-pg-primary/10 bg-pg-bg-soft p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><p className="text-[11px] font-extrabold text-pg-primary">Project images & videos</p><p className="mt-1 text-[10px] text-pg-muted">Add multiple images and MP4/WebM videos. First media item becomes the card cover.</p></div><button type="button" onClick={() => patch({ media: [...(project.media || []), blankMedia()] })} disabled={(project.media || []).length >= 12} className="inline-flex items-center gap-1.5 rounded-lg bg-pg-bg px-3 py-2 text-[10px] font-bold text-pg-secondary-ink disabled:opacity-40"><ImagePlus size={13} />Add media</button></div>
      {(project.media || []).map((media, index) => <div key={`${project.id}-media-${index}`} className="mb-3 rounded-xl border border-pg-primary/10 bg-white p-3 last:mb-0"><div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-bold text-pg-muted">MEDIA {String(index + 1).padStart(2, "0")}{index === 0 ? " · CARD COVER" : ""}</span><button type="button" onClick={() => removeMedia(index)} className="inline-flex items-center gap-1 text-[10px] font-bold text-red-500 hover:text-red-700"><Trash2 size={12} />Remove</button></div><MediaField label={`Image or video ${index + 1}`} media={media} token={token} onChange={value => updateMedia(index, value)} /></div>)}
      {!project.media?.length && <div className="rounded-xl border border-dashed border-pg-primary/20 bg-white px-4 py-7 text-center"><Clapperboard className="mx-auto text-pg-muted" size={22} /><p className="mt-2 text-[10px] text-pg-muted">No media added yet. Add an image or video to make this project stand out.</p></div>}
      <p className="mt-3 text-[9px] leading-5 text-pg-muted">Uploads use the current API upload storage. Images: up to 12 MB; videos: up to 100 MB each. For Vercel/serverless deployments, connect persistent object storage before relying on local uploads long-term.</p>
    </section>
    <label className="flex items-start gap-2 rounded-xl border border-pg-secondary/20 bg-pg-bg-soft p-3 text-[10px] font-semibold text-pg-ink"><input type="checkbox" checked={Boolean(project.featured)} onChange={event => patch({ featured: event.target.checked })} className="mt-0.5 rounded border-pg-primary/20 text-pg-secondary-ink focus:ring-pg-secondary" /><span><strong className="block text-pg-primary">Feature this project</strong><span className="font-normal text-pg-muted">Adds a highlighted badge on the public project card.</span></span></label>
  </div>;
}

const freshPackageDraft = position => ({ id: "", name: "", audience: "", price: "", note: "per month", featuresText: "", featured: false, position, buttonLabel: "Discuss this plan", buttonHref: "", popupId: "" });

export default function DigitalMarketingProjectsEditor({ popups = [], projects = [], onChange, token, categories = [], categoriesManaged = false, packages = [], packagesManaged = false, partners = [], partnersManaged = false, googleReviews = [], onCategoriesChange = () => {}, onPackagesChange = () => {}, onPartnersChange = () => {}, onGoogleReviewsChange = () => {} }) {
  const [draft, setDraft] = useState(emptyProject);
  const [editingId, setEditingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [managerTab, setManagerTab] = useState("projects");
  const [categoryDraft, setCategoryDraft] = useState({ name: "", icon: "Building2", showOnWebsite: false });
  const [editingCategoryId, setEditingCategoryId] = useState("");
  const [packageDraft, setPackageDraft] = useState(() => freshPackageDraft(1));
  const [editingPackageId, setEditingPackageId] = useState("");
  const [partnerDraft, setPartnerDraft] = useState(() => ({ id: uid(), name: "", logo: { kind: "image", source: "url", url: "" } }));
  const [editingPartnerId, setEditingPartnerId] = useState("");
  const [reviewDraft, setReviewDraft] = useState({ id: "", author: "", rating: 5, date: "", reviewText: "", serviceCategory: "digital-marketing", showOnWebsite: true, sourceUrl: "" });
  const [editingReviewId, setEditingReviewId] = useState("");

  const industryList = categoriesManaged ? categories : (categories.length ? categories : defaultCategories);
  const categoryOptions = industryList.length ? industryList : [{ id: "other", name: "Other", icon: "Activity" }];
  const rawPackageList = packagesManaged ? packages : (packages.length ? packages : defaultPackages);
  const packageList = rawPackageList.map((plan, index) => ({ ...plan, order: Number(plan.order) > 0 ? Number(plan.order) : index + 1 }))
    .sort((a, b) => a.order - b.order);
  const partnerList = (partnersManaged ? partners : (partners || []))
    .map((partner, index) => ({ ...partner, order: Number(partner.order) > 0 ? Number(partner.order) : index + 1 }))
    .sort((a, b) => a.order - b.order);
  const googleReviewList = (googleReviews || []).slice(0, 8);

  const changeProject = (id, next) => onChange(projects.map(project => project.id === id ? next : project));
  const addProject = event => {
    event.preventDefault();
    if (!draft.title.trim()) { setError("Project title is required."); return; }
    onChange([...projects, { ...draft, title: draft.title.trim() }]);
    setDraft(emptyProject()); setError(""); setNotice("Project added to the page draft. Click Save all changes to publish it.");
  };
  const move = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= projects.length) return;
    const next = [...projects]; [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    onChange(next); setNotice("Project order updated. Save to publish the new order.");
  };
  const remove = id => {
    onChange(projects.filter(project => project.id !== id));
    if (editingId === id) setEditingId("");
    setNotice("Project removed from the page draft. Save to publish the change.");
  };

  const saveCategory = event => {
    event.preventDefault();
    const name = categoryDraft.name.trim();
    if (!name) return;
    const duplicate = industryList.some(item => item.name.toLowerCase() === name.toLowerCase() && item.id !== editingCategoryId);
    if (duplicate) { setNotice("This category already exists."); return; }
    if (editingCategoryId) {
      const previous = industryList.find(item => item.id === editingCategoryId);
      const nextIndustries = industryList.map(item => item.id === editingCategoryId ? { ...item, ...categoryDraft, name } : item);
      const nextProjects = previous && previous.name !== name
        ? projects.map(project => project.category === previous.name ? { ...project, category: name } : project)
        : undefined;
      onCategoriesChange(nextIndustries, nextProjects);
      setNotice("Category updated. Save all changes to publish it.");
    } else {
      onCategoriesChange([...industryList, { id: uid(), ...categoryDraft, name }]);
      setNotice("Category added. Save all changes to publish it.");
    }
    setCategoryDraft({ name: "", icon: "Building2", showOnWebsite: false });
    setEditingCategoryId("");
  };
  const editCategory = category => {
    setEditingCategoryId(category.id);
    setCategoryDraft({ name: category.name || "", icon: category.icon || "Activity", showOnWebsite: category.showOnWebsite !== false });
  };
  const deleteCategory = id => {
    const removed = industryList.find(item => item.id === id);
    const nextIndustries = industryList.filter(item => item.id !== id);
    const nextProjects = removed
      ? projects.map(project => project.category === removed.name ? { ...project, category: "Other" } : project)
      : undefined;
    onCategoriesChange(nextIndustries, nextProjects);
    if (editingCategoryId === id) { setEditingCategoryId(""); setCategoryDraft({ name: "", icon: "Building2", showOnWebsite: false }); }
    setNotice("Category removed from the draft. Existing projects were moved to Other.");
  };
  const toggleCategoryVisibility = (id, showOnWebsite) => onCategoriesChange(industryList.map(item => item.id === id ? { ...item, showOnWebsite } : item));

  const savePackage = event => {
    event.preventDefault();
    if (!packageDraft.name.trim()) { setNotice("Package name is required."); return; }
    const features = packageDraft.featuresText.split("\n").map(value => value.trim()).filter(Boolean).slice(0, 30);
    const withoutCurrent = packageList.filter(item => item.id !== editingPackageId);
    const position = Math.max(1, Math.min(withoutCurrent.length + 1, Number(packageDraft.position) || withoutCurrent.length + 1));
    const saved = { id: editingPackageId || uid(), name: packageDraft.name.trim(), audience: packageDraft.audience.trim(), price: packageDraft.price.trim(), note: packageDraft.note.trim(), features, featured: Boolean(packageDraft.featured), buttonLabel: packageDraft.buttonLabel.trim(), buttonHref: packageDraft.buttonHref.trim(), popupId: packageDraft.popupId || "" };
    withoutCurrent.splice(position - 1, 0, saved);
    onPackagesChange(withoutCurrent.map((item, index) => ({ ...item, order: index + 1 })));
    setEditingPackageId("");
    setPackageDraft(freshPackageDraft(withoutCurrent.length + 1));
    setNotice(editingPackageId ? "Package updated and reordered. Save all changes to publish." : "Package created. Save all changes to publish.");
  };
  const editPackage = (plan, index) => {
    setEditingPackageId(plan.id);
    setPackageDraft({ id: plan.id, name: plan.name || "", audience: plan.audience || "", price: plan.price || "", note: plan.note || "per month", featuresText: (plan.features || []).join("\n"), featured: Boolean(plan.featured), position: index + 1, buttonLabel: plan.buttonLabel ?? "Discuss this plan", buttonHref: plan.buttonHref || "", popupId: plan.popupId || "" });
  };
  const deletePackage = id => {
    const next = packageList.filter(item => item.id !== id).map((item, index) => ({ ...item, order: index + 1 }));
    onPackagesChange(next);
    if (editingPackageId === id) { setEditingPackageId(""); setPackageDraft(freshPackageDraft(next.length + 1)); }
    setNotice("Package deleted. Save all changes to publish.");
  };
  const movePackage = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= packageList.length) return;
    const next = [...packageList]; [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    onPackagesChange(next.map((item, order) => ({ ...item, order: order + 1 })));
    setNotice("Package display order updated. Save all changes to publish.");
  };
  const savePartner = event => {
    event.preventDefault();
    const name = partnerDraft.name.trim();
    const logo = { ...(partnerDraft.logo || {}), kind: "image" };
    if (!name) { setNotice("Partner name is required."); return; }
    if (!logo.url?.trim()) { setNotice("Please add a partner logo image URL or upload an image."); return; }
    if (editingPartnerId) {
      onPartnersChange(partnerList.map(item => item.id === editingPartnerId ? { ...item, name, logo } : item));
      setNotice("Partner updated. Save all changes to publish it.");
    } else {
      onPartnersChange([...partnerList, { id: uid(), name, logo, order: partnerList.length + 1 }]);
      setNotice("Partner added. Save all changes to publish it.");
    }
    setPartnerDraft({ id: uid(), name: "", logo: { kind: "image", source: "url", url: "" } });
    setEditingPartnerId("");
  };
  const editPartner = partner => {
    setEditingPartnerId(partner.id);
    setPartnerDraft({ id: partner.id, name: partner.name || "", logo: { kind: "image", source: partner.logo?.source || "url", url: partner.logo?.url || "" } });
  };
  const deletePartner = id => {
    const next = partnerList.filter(item => item.id !== id).map((item, index) => ({ ...item, order: index + 1 }));
    onPartnersChange(next);
    if (editingPartnerId === id) {
      setEditingPartnerId("");
      setPartnerDraft({ id: uid(), name: "", logo: { kind: "image", source: "url", url: "" } });
    }
    setNotice("Partner removed. Save all changes to publish.");
  };
  const movePartner = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= partnerList.length) return;
    const next = [...partnerList]; [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
    onPartnersChange(next.map((item, order) => ({ ...item, order: order + 1 })));
    setNotice("Partner display order updated. Save all changes to publish.");
  };
  const saveGoogleReview = event => {
    event.preventDefault();
    const author = reviewDraft.author.trim();
    const reviewText = reviewDraft.reviewText.trim();
    if (!author || !reviewText) { setNotice("Reviewer name and the exact Google review text are required."); return; }
    const record = {
      id: editingReviewId || uid(), author, reviewText,
      rating: Math.max(1, Math.min(5, Number(reviewDraft.rating) || 5)),
      date: reviewDraft.date.trim(),
      serviceCategory: reviewDraft.serviceCategory || "digital-marketing",
      showOnWebsite: reviewDraft.showOnWebsite !== false,
      sourceUrl: reviewDraft.sourceUrl.trim(),
    };
    if (editingReviewId) {
      onGoogleReviewsChange(googleReviewList.map(item => item.id === editingReviewId ? record : item));
      setNotice("Google review updated. Save all changes to publish.");
    } else {
      if (googleReviewList.length >= 8) { setNotice("You can publish up to 8 selected Google reviews. Edit or delete one before adding another."); return; }
      onGoogleReviewsChange([...googleReviewList, record]);
      setNotice("Google review added. Save all changes to publish.");
    }
    setReviewDraft({ id: "", author: "", rating: 5, date: "", reviewText: "", serviceCategory: "digital-marketing", showOnWebsite: true, sourceUrl: "" });
    setEditingReviewId("");
  };
  const editGoogleReview = review => {
    setEditingReviewId(review.id);
    setReviewDraft({ id: review.id, author: review.author || "", rating: Number(review.rating) || 5, date: review.date || "", reviewText: review.reviewText || "", serviceCategory: review.serviceCategory || "digital-marketing", showOnWebsite: review.showOnWebsite !== false, sourceUrl: review.sourceUrl || "" });
  };
  const deleteGoogleReview = id => {
    onGoogleReviewsChange(googleReviewList.filter(item => item.id !== id));
    if (editingReviewId === id) {
      setEditingReviewId("");
      setReviewDraft({ id: "", author: "", rating: 5, date: "", reviewText: "", serviceCategory: "digital-marketing", showOnWebsite: true, sourceUrl: "" });
    }
    setNotice("Google review removed from the draft. Save all changes to publish.");
  };

  return <section className="space-y-5">
    <nav className="flex flex-wrap gap-2 rounded-xl bg-pg-bg p-1">{[["projects", "Projects"], ["industries", "Industries / Categories"], ["packages", "Packages"], ["partners", "Partners & Platforms"], ["reviews", "Google reviews"]].map(([key, label]) => <button key={key} type="button" onClick={() => setManagerTab(key)} className={`rounded-lg px-4 py-2.5 text-[10px] font-bold transition ${managerTab === key ? "bg-white text-pg-primary shadow-sm" : "text-pg-muted hover:text-pg-primary"}`}>{label}</button>)}</nav>
    {notice && <p role="status" className="rounded-xl bg-pg-bg px-3 py-2.5 text-[10px] font-semibold text-pg-secondary-ink">{notice}</p>}
    {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2.5 text-[10px] font-semibold text-red-600">{error}</p>}

    {managerTab === "projects" && <>
      <header className="flex flex-wrap items-end justify-between gap-3"><div><p className="font-mono text-[9px] font-bold tracking-[1.5px] text-pg-secondary-ink">DIGITAL MARKETING · PROJECT CMS</p><h3 className="mt-1 text-xl font-extrabold text-pg-primary">Permanent project manager</h3><p className="mt-1 max-w-2xl text-[11px] leading-6 text-pg-muted">Add project stories, connect them to industry categories and publish changes with Save all changes.</p></div><div className="rounded-xl border border-pg-primary/10 bg-white px-4 py-3 text-right"><p className="text-[9px] font-bold uppercase tracking-wider text-pg-muted">Saved in this page draft</p><p className="mt-0.5 text-2xl font-black text-pg-primary">{projects.length}<span className="ml-1 text-xs font-semibold text-pg-muted">projects</span></p></div></header>
      <form onSubmit={addProject} className="rounded-2xl border border-pg-secondary/25 bg-white p-4 shadow-[0_12px_36px_rgba(11,61,145,.05)] sm:p-6">
        <div className="mb-4 flex items-center gap-3 border-b border-pg-primary/10 pb-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-pg-bg text-pg-secondary-ink"><Plus size={19} /></span><div><h4 className="text-sm font-extrabold text-pg-primary">Add a new project</h4><p className="mt-1 text-[10px] text-pg-muted">Add project content and any image/video media. There is no fixed project-count field limit.</p></div></div>
        <ProjectFields project={draft} onChange={setDraft} token={token} categories={categoryOptions} />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-pg-primary/10 pt-4"><p className="text-[10px] text-pg-muted">The project is not public until you save the page.</p><button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-pg-primary px-5 py-3 text-[11px] font-bold text-white transition hover:-translate-y-0.5 hover:bg-pg-secondary"><Plus size={14} />Add project to page</button></div>
      </form>
      <section className="rounded-2xl border border-pg-primary/10 bg-white p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h4 className="flex items-center gap-2 text-sm font-extrabold text-pg-primary"><FolderKanban size={16} className="text-pg-secondary-ink" />Projects on this page</h4><p className="mt-1 text-[10px] text-pg-muted">The public page displays up to 8 cards at a time (4 columns × 2 rows on desktop).</p></div><span className="rounded-full bg-pg-bg px-3 py-1.5 text-[9px] font-bold text-pg-muted">{projects.length} total</span></div>
        {projects.length ? <div className="space-y-2">{projects.map((project, index) => { const editing = editingId === project.id; return <article key={project.id} className={`overflow-hidden rounded-xl border transition ${editing ? "border-pg-secondary/50 bg-pg-bg-soft" : "border-pg-primary/10 bg-pg-bg-soft"}`}>
          <div className="flex flex-wrap items-center gap-3 p-3 sm:p-4"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-pg-primary text-[10px] font-black text-white">{String(index + 1).padStart(2, "0")}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-extrabold text-pg-primary">{project.title || "Untitled project"}</p><p className="mt-1 truncate text-[9px] text-pg-muted">{project.category || "Other"}{project.client ? ` · ${project.client}` : ""} · {(project.media || []).length} media item(s)</p></div><div className="flex items-center gap-1"><button type="button" title="Move up" onClick={() => move(index, -1)} disabled={index === 0} className="grid h-8 w-8 place-items-center rounded-lg border border-pg-primary/10 bg-white text-pg-muted hover:text-pg-secondary-ink disabled:opacity-30"><ArrowUp size={13} /></button><button type="button" title="Move down" onClick={() => move(index, 1)} disabled={index === projects.length - 1} className="grid h-8 w-8 place-items-center rounded-lg border border-pg-primary/10 bg-white text-pg-muted hover:text-pg-secondary-ink disabled:opacity-30"><ArrowDown size={13} /></button><button type="button" onClick={() => setEditingId(editing ? "" : project.id)} className="inline-flex h-8 items-center gap-1 rounded-lg border border-pg-primary/10 bg-white px-2.5 text-[9px] font-bold text-pg-primary hover:border-pg-secondary">{editing ? <X size={12} /> : <Pencil size={12} />}{editing ? "Close" : "Edit"}<ChevronDown size={11} className={`transition ${editing ? "rotate-180" : ""}`} /></button><button type="button" title="Delete project" onClick={() => remove(project.id)} className="grid h-8 w-8 place-items-center rounded-lg bg-red-50 text-red-500 hover:bg-red-100"><Trash2 size={13} /></button></div></div>
          {editing && <div className="border-t border-pg-secondary/20 p-3 sm:p-5"><ProjectFields project={project} onChange={next => changeProject(project.id, next)} token={token} categories={categoryOptions} /><div className="mt-4 flex justify-end"><button type="button" onClick={() => { setEditingId(""); setNotice("Project edits are in the page draft. Click Save all changes to publish them."); }} className="inline-flex items-center gap-2 rounded-lg bg-pg-primary px-4 py-2.5 text-[10px] font-bold text-white hover:bg-pg-primary-dark transition-colors duration-300"><Check size={13} />Done editing</button></div></div>}
        </article>; })}</div> : <div className="rounded-xl border border-dashed border-pg-primary/20 bg-pg-bg-soft px-5 py-12 text-center"><FolderKanban size={27} className="mx-auto text-pg-muted" /><p className="mt-3 text-sm font-bold text-pg-primary">Your project showcase is ready</p><p className="mx-auto mt-1 max-w-md text-[10px] leading-5 text-pg-muted">Add your first project above. It will appear automatically in Featured Projects after saving.</p></div>}
      </section>
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[10px] leading-5 text-amber-800"><Save size={14} className="shrink-0" /><span><strong>Remember to publish:</strong> click “Save page” or “Save all changes”.</span></div>
    </>}

    {managerTab === "industries" && <section className="space-y-4 rounded-2xl border border-pg-primary/10 bg-white p-5">
      <div><h3 className="text-lg font-extrabold text-pg-primary">Industry & category manager</h3><p className="mt-1 text-xs leading-6 text-pg-muted">Create categories, choose a visual icon and decide whether each category should appear in the public Industries section. The same saved categories populate the Project form.</p></div>
      <form className="grid gap-3 rounded-xl border border-dashed border-pg-secondary/50 bg-pg-bg-soft p-4 sm:grid-cols-2" onSubmit={saveCategory}>
        <h4 className="font-bold text-sm text-pg-primary sm:col-span-2">{editingCategoryId ? "Edit industry / category" : "Add an industry / category"}</h4>
        <label className={labelClass}>Category name<input required className={input} value={categoryDraft.name} onChange={event => setCategoryDraft(current => ({ ...current, name: event.target.value }))} placeholder="e.g. Automotive" maxLength={100}/></label>
        <label className={labelClass}>Industry icon<select className={input} value={categoryDraft.icon} onChange={event => setCategoryDraft(current => ({ ...current, icon: event.target.value }))}>{ICON_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="flex items-center gap-2 text-[10px] font-semibold text-pg-muted sm:col-span-2"><input type="checkbox" checked={categoryDraft.showOnWebsite} onChange={event => setCategoryDraft(current => ({ ...current, showOnWebsite: event.target.checked }))} className="rounded border-pg-primary/20 text-pg-secondary-ink focus:ring-pg-secondary"/><span>Show this category in the website's Industries section?</span></label>
        <div className="flex flex-wrap gap-2 sm:col-span-2"><button className="inline-flex items-center gap-2 rounded-xl bg-pg-primary px-4 py-2.5 text-xs font-bold text-white hover:bg-pg-primary-dark transition-colors duration-300"><Save size={13}/>{editingCategoryId ? "Update category" : "Save category"}</button>{editingCategoryId && <button type="button" onClick={() => { setEditingCategoryId(""); setCategoryDraft({ name: "", icon: "Building2", showOnWebsite: false }); }} className="rounded-xl border border-pg-primary/15 bg-white px-4 py-2.5 text-xs font-bold text-pg-muted">Cancel edit</button>}</div>
      </form>
      <div className="space-y-2"><div className="flex items-center justify-between"><h4 className="text-xs font-extrabold text-pg-primary">Saved categories</h4><span className="text-[10px] font-semibold text-pg-muted">{industryList.length} total</span></div>
        {industryList.length ? industryList.map(category => { const Icon = INDUSTRY_ICON_COMPONENTS[category.icon] || Activity; return <div key={category.id || category.name} className="flex flex-wrap items-center gap-3 rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-pg-bg text-pg-secondary-ink"><Icon size={18}/></span><span className="min-w-0 flex-1 text-xs font-bold text-pg-primary">{category.name}<small className="mt-1 block text-[9px] font-medium text-pg-muted">{category.icon || "Activity"}</small></span><label className="flex items-center gap-2 text-[10px] font-semibold text-pg-muted"><input type="checkbox" checked={category.showOnWebsite !== false} onChange={event => toggleCategoryVisibility(category.id, event.target.checked)} className="rounded border-pg-primary/20 text-pg-secondary-ink"/>Show on website</label><button type="button" onClick={() => editCategory(category)} className="inline-flex items-center gap-1 rounded-lg border border-pg-primary/10 bg-white px-3 py-2 text-[10px] font-bold text-pg-primary"><Pencil size={12}/>Edit</button><button type="button" onClick={() => deleteCategory(category.id)} className="rounded-lg bg-red-50 p-2 text-red-500" aria-label={`Delete ${category.name}`}><Trash2 size={14}/></button></div>; }) : <p className="rounded-xl border border-dashed border-pg-primary/15 p-6 text-center text-xs text-pg-muted">No categories saved. Add one using the form above.</p>}
      </div>
    </section>}

    {managerTab === "packages" && <section className="space-y-4 rounded-2xl border border-pg-primary/10 bg-white p-5">
      <div><h3 className="text-lg font-extrabold text-pg-primary">Pricing package manager</h3><p className="mt-1 text-xs leading-6 text-pg-muted">Use this one form to create or edit any package. Saved packages appear below, where you can edit, delete and change their display number.</p></div>
      <form className="grid gap-3 rounded-xl border border-dashed border-pg-secondary/50 bg-pg-bg-soft p-4 sm:grid-cols-2" onSubmit={savePackage}>
        <h4 className="font-bold text-sm text-pg-primary sm:col-span-2">{editingPackageId ? "Edit saved package" : "Create a package"}</h4>
        <label className={labelClass}>Package name<input required className={input} value={packageDraft.name} onChange={event => setPackageDraft(current => ({ ...current, name: event.target.value }))} placeholder="e.g. Growth" maxLength={100}/></label>
        <label className={labelClass}>Price<input className={input} value={packageDraft.price} onChange={event => setPackageDraft(current => ({ ...current, price: event.target.value }))} placeholder="e.g. ₹14,999" maxLength={60}/></label>
        <label className={labelClass}>Audience / description<input className={input} value={packageDraft.audience} onChange={event => setPackageDraft(current => ({ ...current, audience: event.target.value }))} placeholder="Who this package is for" maxLength={300}/></label>
        <label className={labelClass}>Price note<input className={input} value={packageDraft.note} onChange={event => setPackageDraft(current => ({ ...current, note: event.target.value }))} placeholder="per month" maxLength={60}/></label>
        <label className={labelClass}>Package display number<input type="number" min="1" max={packageList.length + (editingPackageId ? 0 : 1)} className={input} value={packageDraft.position} onChange={event => setPackageDraft(current => ({ ...current, position: event.target.value }))}/></label>
        <label className="flex items-center gap-2 self-end pb-3 text-[10px] font-semibold text-pg-muted"><input type="checkbox" checked={packageDraft.featured} onChange={event => setPackageDraft(current => ({ ...current, featured: event.target.checked }))} className="rounded border-pg-primary/20 text-pg-secondary-ink"/>Mark as Most chosen</label>
        <div className="grid gap-3 rounded-xl border border-pg-secondary/25 bg-white p-3 sm:col-span-2 sm:grid-cols-2">
          <p className="text-[11px] font-extrabold text-pg-primary sm:col-span-2">Package button (“Discuss this plan”)</p>
          <label className={labelClass}>Button text<input className={input} value={packageDraft.buttonLabel} onChange={event => setPackageDraft(current => ({ ...current, buttonLabel: event.target.value }))} placeholder="Discuss this plan" maxLength={60}/></label>
          <label className={labelClass}>Click par kaunsa popup khule?<select className={input} value={packageDraft.popupId} onChange={event => setPackageDraft(current => ({ ...current, popupId: event.target.value }))}><option value="">No popup — sirf link kholo</option>{popups.map(popup => <option key={popup.id} value={popup.id}>{popup.name || "Untitled popup"}</option>)}{packageDraft.popupId && !popups.some(popup => popup.id === packageDraft.popupId) && <option value={packageDraft.popupId}>(Deleted popup — dobara choose karein)</option>}</select></label>
          {!packageDraft.popupId && <label className={`${labelClass} sm:col-span-2`}>Button link <span className="font-normal text-pg-muted">(popup na ho tab use hota hai)</span><input className={input} value={packageDraft.buttonHref} onChange={event => setPackageDraft(current => ({ ...current, buttonHref: event.target.value }))} placeholder="#growth-diagnostic  ya  /contact  ya  https://…" maxLength={1000}/></label>}
          <p className="text-[9px] leading-4 text-pg-muted sm:col-span-2">{popups.length ? "Popups wahi hain jo aapne Design Studio → Popups tab me banaye hain." : "Abhi is page par koi popup nahi hai. Pehle Design Studio → Popups tab me popup banao aur page save karo, phir yahan dikhega."}</p>
        </div>
        <label className={`${labelClass} sm:col-span-2`}>Features (one per line)<textarea rows={4} className={input} value={packageDraft.featuresText} onChange={event => setPackageDraft(current => ({ ...current, featuresText: event.target.value }))} placeholder={'Basic on-page SEO foundation\n8 social posts per month\nMonthly performance summary'}/></label>
        <div className="flex flex-wrap gap-2 sm:col-span-2"><button className="inline-flex items-center gap-2 rounded-xl bg-pg-primary px-4 py-2.5 text-xs font-bold text-white hover:bg-pg-primary-dark transition-colors duration-300"><Save size={13}/>{editingPackageId ? "Update package" : "Save package"}</button>{editingPackageId && <button type="button" onClick={() => { setEditingPackageId(""); setPackageDraft(freshPackageDraft(packageList.length + 1)); }} className="rounded-xl border border-pg-primary/15 bg-white px-4 py-2.5 text-xs font-bold text-pg-muted">Cancel edit</button>}</div>
      </form>
      <div className="space-y-2"><div className="flex items-center justify-between"><h4 className="text-xs font-extrabold text-pg-primary">Saved packages</h4><span className="text-[10px] font-semibold text-pg-muted">{packageList.length} total</span></div>
        {packageList.length ? packageList.map((plan, index) => <article key={plan.id || plan.name} className="flex flex-wrap items-center gap-3 rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-pg-primary text-xs font-black text-white">{String(index + 1).padStart(2, "0")}</span><div className="min-w-0 flex-1"><p className="text-xs font-extrabold text-pg-primary">{plan.name} <span className="font-semibold text-pg-secondary-ink">{plan.price}</span>{plan.featured && <span className="ml-2 rounded-full bg-pg-bg px-2 py-1 text-[8px] font-bold uppercase text-pg-secondary-ink">Most chosen</span>}</p><p className="mt-1 text-[9px] text-pg-muted">Position {index + 1} · {(plan.features || []).length} features · Button: “{plan.buttonLabel ?? "Discuss this plan"}”{plan.popupId ? (popups.find(popup => popup.id === plan.popupId) ? ` → popup: ${popups.find(popup => popup.id === plan.popupId).name}` : " → popup (deleted)") : ""}</p></div><div className="flex items-center gap-1"><button type="button" title="Move package up" onClick={() => movePackage(index, -1)} disabled={index === 0} className="grid h-8 w-8 place-items-center rounded-lg border border-pg-primary/10 bg-white text-pg-muted disabled:opacity-30"><ArrowUp size={13}/></button><button type="button" title="Move package down" onClick={() => movePackage(index, 1)} disabled={index === packageList.length - 1} className="grid h-8 w-8 place-items-center rounded-lg border border-pg-primary/10 bg-white text-pg-muted disabled:opacity-30"><ArrowDown size={13}/></button><button type="button" onClick={() => editPackage(plan, index)} className="inline-flex items-center gap-1 rounded-lg border border-pg-primary/10 bg-white px-3 py-2 text-[10px] font-bold text-pg-primary"><Pencil size={12}/>Edit</button><button type="button" onClick={() => deletePackage(plan.id)} className="rounded-lg bg-red-50 p-2 text-red-500" aria-label={`Delete ${plan.name}`}><Trash2 size={14}/></button></div></article>) : <p className="rounded-xl border border-dashed border-pg-primary/15 p-6 text-center text-xs text-pg-muted">No packages saved yet. Create the first package using the form above.</p>}
      </div>
    </section>}
    {managerTab === "partners" && <section className="space-y-4 rounded-2xl border border-pg-primary/10 bg-white p-5">
      <div><p className="font-mono text-[9px] font-bold tracking-[1.5px] text-pg-secondary-ink">DIGITAL MARKETING · PARTNER CMS</p><h3 className="mt-1 text-lg font-extrabold text-pg-primary">Partners & platform strip</h3><p className="mt-1 text-xs leading-6 text-pg-muted">Add each partner or platform with its original-colour logo. Saved logos appear in a continuous, automatically moving strip after the Packages section on the public page.</p></div>
      <form onSubmit={savePartner} className="grid gap-4 rounded-xl border border-dashed border-pg-secondary/50 bg-pg-bg-soft p-4 sm:grid-cols-2">
        <h4 className="text-sm font-extrabold text-pg-primary sm:col-span-2">{editingPartnerId ? "Edit partner / platform" : "Add a partner / platform"}</h4>
        <label className={labelClass}>Partner name <span className="text-red-500">*</span><input required className={input} value={partnerDraft.name} onChange={event => setPartnerDraft(current => ({ ...current, name: event.target.value }))} placeholder="e.g. Google Ads" maxLength={100}/></label>
        <div className="sm:col-span-2"><MediaField label="Partner logo / image" media={{ ...(partnerDraft.logo || {}), kind: "image" }} token={token} onChange={value => setPartnerDraft(current => ({ ...current, logo: { ...value, kind: "image" } }))}/><p className="mt-2 text-[9px] text-pg-muted">Use a transparent PNG, SVG URL, WebP or high-quality logo image. The original image colours are retained; no grayscale or opacity filter is applied.</p></div>
        <div className="flex flex-wrap gap-2 sm:col-span-2"><button className="inline-flex items-center gap-2 rounded-xl bg-pg-primary px-4 py-2.5 text-xs font-bold text-white hover:bg-pg-primary-dark transition-colors duration-300"><Save size={13}/>{editingPartnerId ? "Update partner" : "Save partner"}</button>{editingPartnerId && <button type="button" onClick={() => { setEditingPartnerId(""); setPartnerDraft({ id: uid(), name: "", logo: { kind: "image", source: "url", url: "" } }); }} className="rounded-xl border border-pg-primary/15 bg-white px-4 py-2.5 text-xs font-bold text-pg-muted">Cancel edit</button>}</div>
      </form>
      <div className="space-y-2"><div className="flex items-center justify-between"><h4 className="text-xs font-extrabold text-pg-primary">Saved partners</h4><span className="text-[10px] font-semibold text-pg-muted">{partnerList.length} total</span></div>
        {partnerList.length ? partnerList.map((partner, index) => <article key={partner.id || partner.name} className="flex flex-wrap items-center gap-3 rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-3"><span className="flex h-11 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-pg-primary/10 bg-white p-1.5"><img src={partner.logo?.url || ""} alt={partner.name} className="block h-full w-full object-contain"/></span><div className="min-w-0 flex-1"><p className="truncate text-xs font-extrabold text-pg-primary">{partner.name}</p><p className="mt-1 text-[9px] text-pg-muted">Position {index + 1}</p></div><div className="flex items-center gap-1"><button type="button" title="Move up" onClick={() => movePartner(index, -1)} disabled={index === 0} className="grid h-8 w-8 place-items-center rounded-lg border border-pg-primary/10 bg-white text-pg-muted disabled:opacity-30"><ArrowUp size={13}/></button><button type="button" title="Move down" onClick={() => movePartner(index, 1)} disabled={index === partnerList.length - 1} className="grid h-8 w-8 place-items-center rounded-lg border border-pg-primary/10 bg-white text-pg-muted disabled:opacity-30"><ArrowDown size={13}/></button><button type="button" onClick={() => editPartner(partner)} className="inline-flex items-center gap-1 rounded-lg border border-pg-primary/10 bg-white px-3 py-2 text-[10px] font-bold text-pg-primary"><Pencil size={12}/>Edit</button><button type="button" onClick={() => deletePartner(partner.id)} aria-label={`Delete ${partner.name}`} className="rounded-lg bg-red-50 p-2 text-red-500"><Trash2 size={14}/></button></div></article>) : <p className="rounded-xl border border-dashed border-pg-primary/15 p-6 text-center text-xs text-pg-muted">No partner logos added yet. Use the form above to add the first one.</p>}
      </div>
    </section>}
    {managerTab === "reviews" && <section className="space-y-4 rounded-2xl border border-pg-primary/10 bg-white p-5">
      <div><p className="font-mono text-[9px] font-bold tracking-[1.5px] text-pg-secondary-ink">DIGITAL MARKETING · GOOGLE REVIEW CMS</p><h3 className="mt-1 text-lg font-extrabold text-pg-primary">Selected Google reviews</h3><p className="mt-1 max-w-3xl text-xs leading-6 text-pg-muted">Add up to 8 authentic Google reviews. Copy the reviewer name and review text exactly from your Google listing, then select the related digital marketing service. The public carousel only shows enabled Digital Marketing, SEO, Social Media, PPC and Local SEO reviews.</p></div>
      <form onSubmit={saveGoogleReview} className="grid gap-3 rounded-xl border border-dashed border-pg-secondary/50 bg-pg-bg-soft p-4 sm:grid-cols-2">
        <h4 className="text-sm font-extrabold text-pg-primary sm:col-span-2">{editingReviewId ? "Edit Google review" : "Add a Google review"}</h4>
        <label className={labelClass}>Reviewer name <span className="text-red-500">*</span><input required className={input} value={reviewDraft.author} onChange={event => setReviewDraft(current => ({ ...current, author: event.target.value }))} placeholder="Name shown on Google" maxLength={120}/></label>
        <label className={labelClass}>Service category<select className={input} value={reviewDraft.serviceCategory} onChange={event => setReviewDraft(current => ({ ...current, serviceCategory: event.target.value }))}><option value="digital-marketing">Digital Marketing</option><option value="seo">SEO</option><option value="social-media">Social Media Marketing</option><option value="ppc">PPC / Google Ads</option><option value="local-seo">Local SEO</option><option value="web-development">Web development (not shown)</option><option value="training">Training (not shown)</option><option value="other">Other (not shown)</option></select></label>
        <label className={labelClass}>Star rating<select className={input} value={reviewDraft.rating} onChange={event => setReviewDraft(current => ({ ...current, rating: Number(event.target.value) }))}>{[5,4,3,2,1].map(value => <option key={value} value={value}>{value} / 5 stars</option>)}</select></label>
        <label className={labelClass}>Review date / time label<input className={input} value={reviewDraft.date} onChange={event => setReviewDraft(current => ({ ...current, date: event.target.value }))} placeholder="e.g. 2 weeks ago or 12 Aug 2026" maxLength={60}/></label>
        <label className={`${labelClass} sm:col-span-2`}>Original Google review text <span className="text-red-500">*</span><textarea required rows={5} className={input} value={reviewDraft.reviewText} onChange={event => setReviewDraft(current => ({ ...current, reviewText: event.target.value }))} placeholder="Paste the review exactly as it appears on Google. Do not rewrite or invent review text." maxLength={3000}/></label>
        <label className={`${labelClass} sm:col-span-2`}>Direct Google review link (optional)<input type="url" className={input} value={reviewDraft.sourceUrl} onChange={event => setReviewDraft(current => ({ ...current, sourceUrl: event.target.value }))} placeholder="Paste a share link for this review, if available" maxLength={1000}/></label>
        <label className="flex items-center gap-2 text-[10px] font-semibold text-pg-muted sm:col-span-2"><input type="checkbox" checked={reviewDraft.showOnWebsite} onChange={event => setReviewDraft(current => ({ ...current, showOnWebsite: event.target.checked }))} className="rounded border-pg-primary/20 text-pg-secondary-ink focus:ring-pg-secondary"/><span>Show this review in the website carousel?</span></label>
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2"><button className="inline-flex items-center gap-2 rounded-xl bg-pg-primary px-4 py-2.5 text-xs font-bold text-white hover:bg-pg-primary-dark transition-colors duration-300"><Save size={13}/>{editingReviewId ? "Update review" : "Save review"}</button>{editingReviewId && <button type="button" onClick={() => { setEditingReviewId(""); setReviewDraft({ id: "", author: "", rating: 5, date: "", reviewText: "", serviceCategory: "digital-marketing", showOnWebsite: true, sourceUrl: "" }); }} className="rounded-xl border border-pg-primary/15 bg-white px-4 py-2.5 text-xs font-bold text-pg-muted">Cancel edit</button>}<span className="text-[9px] text-pg-muted">{googleReviewList.length}/8 selected reviews saved in this draft</span></div>
      </form>
      <div className="space-y-2"><div className="flex items-center justify-between"><h4 className="text-xs font-extrabold text-pg-primary">Saved Google reviews</h4><span className="text-[10px] font-semibold text-pg-muted">{googleReviewList.length} / 8</span></div>
        {googleReviewList.length ? googleReviewList.map((review, index) => <article key={review.id || index} className="flex flex-wrap items-start gap-3 rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-lg font-black" style={{ backgroundImage: "conic-gradient(from -45deg,#4285f4 0 25%,#34a853 25% 50%,#fbbc05 50% 75%,#ea4335 75% 100%)", WebkitBackgroundClip: "text", color: "transparent" }}>G</span><div className="min-w-0 flex-1"><p className="text-xs font-extrabold text-pg-primary">{review.author} <span className="ml-1 text-[9px] font-semibold text-pg-secondary-ink">{review.rating || 5}★</span></p><p className="mt-1 text-[9px] text-pg-muted">{review.serviceCategory || "digital-marketing"} · {review.date || "Date not added"} · {review.showOnWebsite === false ? "Hidden" : "Visible on website"}</p><p className="mt-2 line-clamp-2 text-[10px] leading-5 text-pg-muted">{review.reviewText}</p></div><div className="flex items-center gap-1"><button type="button" onClick={() => editGoogleReview(review)} className="inline-flex items-center gap-1 rounded-lg border border-pg-primary/10 bg-white px-3 py-2 text-[10px] font-bold text-pg-primary"><Pencil size={12}/>Edit</button><button type="button" onClick={() => deleteGoogleReview(review.id)} aria-label={`Delete review by ${review.author}`} className="rounded-lg bg-red-50 p-2 text-red-500"><Trash2 size={14}/></button></div></article>) : <p className="rounded-xl border border-dashed border-pg-primary/15 p-6 text-center text-xs text-pg-muted">No Google reviews saved yet. Add the exact text of your digital marketing reviews above.</p>}
      </div>
      <p className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-[9px] leading-5 text-blue-900">Important: Google Maps listing reviews cannot be reliably scraped by this website. Google Places API returns up to 5 reviews per Place Details request, so it cannot supply 8. To keep all 8 authentic, paste them from your Google listing here; the website will only display the 8 saved, eligible reviews. <a href="https://www.google.com/maps/place/PixelGenix+IT+Solutions/@26.8891657,75.7453937,3515m/data=!3m1!1e3!4m12!1m2!2m1!1spixelgenix+it+solution!3m8!1s0x396db5c092d4e8b9:0x5199edbd85b5d1db!8m2!3d26.8891657!4d75.7644481!9m1!1b1!15sChZwaXhlbGdlbml4IGl0IHNvbHV0aW9uWhgiFnBpeGxlZ2VuaXggaXQgc29sdXRpb26SARBtYXJrZXRpbmdfYWdlbmN54AEA!16s%2Fg%2F11xn3n0xvl?entry=ttu" target="_blank" rel="noreferrer" className="font-bold underline">Open PixelGenix on Google Maps ↗</a></p>
    </section>}
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[10px] leading-5 text-amber-800"><Save size={14} className="shrink-0"/><span><strong>Remember to publish:</strong> click “Save page” or “Save all changes”.</span></div>
  </section>;
}