export default function PolicyText({ title, body, effective }) {
  return (
    <article className="mx-auto max-w-3xl break-words">
      <p className="mb-4 text-xs font-bold uppercase tracking-widest text-pg-secondary-ink">
        PIXELGenix IT Solutions
      </p>
      <h1 className="text-3xl font-extrabold tracking-tight text-pg-primary sm:text-5xl">
        {title}
      </h1>
      {effective && (
        <p className="mt-4 border-b border-pg-primary/15 pb-6 text-sm text-pg-muted">
          Effective{" "}
          <time dateTime={effective}>
            {new Date(effective).toLocaleDateString("en-IN", {
              dateStyle: "long",
              timeZone: "UTC",
            })}
          </time>
        </p>
      )}
      {body.split(/\n\s*\n/).map((part, i) =>
        part.startsWith("## ") ? (
          <h2 key={i} className="mt-8 text-xl font-bold text-pg-primary">
            {part.slice(3)}
          </h2>
        ) : (
          <p key={i} className="mt-4 whitespace-pre-wrap leading-8 text-pg-ink">
            {part}
          </p>
        ),
      )}
    </article>
  );
}
