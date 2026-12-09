import { Star } from "lucide-react";

/**
 * Code section: customer testimonials (React + Tailwind).
 * Fields are declared in registry.js. Three testimonials: leave a "Text" empty to hide that card.
 * @3xl: / @5xl: are container-query classes, so the Design Studio Desktop/Tablet/Mobile preview matches the live page.
 */
const Stars = ({ count, color }) => (
  <div className="flex gap-0.5" aria-label={`${count} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Star
        key={n}
        size={16}
        fill={n <= count ? color : "none"}
        stroke={color}
        strokeWidth={1.6}
      />
    ))}
  </div>
);

function Avatar({ photo, name, color }) {
  if (photo?.url)
    return (
      <img
        src={photo.url}
        alt={name}
        className="h-12 w-12 rounded-full object-cover"
      />
    );
  return (
    <span
      className="grid h-12 w-12 place-items-center rounded-full text-sm font-extrabold text-pg-night"
      style={{ background: color }}
    >
      {(name || "?").trim().charAt(0).toUpperCase()}
    </span>
  );
}

export default function Testimonials(props) {
  const { eyebrow, title, subtitle, accent, dark } = props;
  const items = [1, 2, 3]
    .map((n) => ({
      name: props[`name${n}`],
      role: props[`role${n}`],
      text: props[`text${n}`],
      rating: Math.min(5, Math.max(1, Number(props[`rating${n}`]) || 5)),
      photo: props[`photo${n}`],
    }))
    .filter((item) => item.text);
  return (
    <div
      className={`w-full ${dark ? "bg-pg-night text-white" : "bg-pg-bg-soft text-pg-primary"}`}
    >
      <div className="mx-auto max-w-[1200px] px-6 py-16 @3xl:px-10 @3xl:py-24">
        <div className="mx-auto max-w-2xl text-center">
          {eyebrow && (
            <span
              className="inline-block rounded-full px-3 py-1 font-mono text-[11px] font-bold tracking-widest"
              style={{ background: `${accent}22`, color: accent }}
            >
              {eyebrow}
            </span>
          )}
          <h2 className="mt-4 whitespace-pre-wrap text-3xl font-extrabold leading-tight tracking-tight @3xl:text-4xl @5xl:text-5xl">
            {title}
          </h2>
          {subtitle && (
            <p
              className={`mt-4 text-base leading-8 ${dark ? "text-white/70" : "text-pg-muted"}`}
            >
              {subtitle}
            </p>
          )}
        </div>
        <div className="mt-12 grid gap-6 @3xl:grid-cols-2 @5xl:grid-cols-3">
          {items.map((item, index) => (
            <figure
              key={index}
              className={`flex flex-col rounded-3xl p-7 transition duration-300 hover:-translate-y-1.5 ${dark ? "bg-white/5 ring-1 ring-white/10 hover:ring-white/30" : "bg-white shadow-[0_10px_40px_rgba(11,61,145,.07)] hover:shadow-[0_20px_50px_rgba(11,61,145,.14)]"}`}
            >
              <Stars count={item.rating} color={accent} />
              <blockquote
                className={`mt-5 flex-1 whitespace-pre-wrap text-[15px] leading-7 ${dark ? "text-white/85" : "text-pg-ink"}`}
              >
                “{item.text}”
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <Avatar photo={item.photo} name={item.name} color={accent} />
                <span>
                  <span className="block text-sm font-bold">{item.name}</span>
                  <span
                    className={`block text-xs ${dark ? "text-white/60" : "text-pg-muted"}`}
                  >
                    {item.role}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}
