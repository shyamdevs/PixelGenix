export default function SectionMedia({ media, section = {}, alt = "" }) {
  if (!media?.url) return null;
  const style = {
    "--builder-media-width": section.mediaWidth || "100%",
    "--builder-media-height": section.mediaHeight || "auto",
    "--builder-object-fit": section.objectFit || "cover",
    objectFit: section.objectFit || "cover",
  };
  const classes = "h-auto w-full max-w-full rounded-2xl object-cover shadow-[0_18px_55px_rgba(17,16,82,.12)] lg:h-[var(--builder-media-height)] lg:w-[var(--builder-media-width)]";
  return media.kind === "video"
    ? <video src={media.url} autoPlay muted loop playsInline className={classes} style={style} />
    : <img src={media.url} alt={alt} className={classes} style={style} />;
}
