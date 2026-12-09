const initials = name => name.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();

/** A member's photo, or a coloured block with initials while no photo is uploaded. */
export default function Face({ member }) {
  return member.photo?.url
    ? <img src={member.photo.url} alt={member.name} draggable={false} loading="lazy" className="absolute inset-0 size-full object-cover" />
    : <span aria-hidden="true" className="absolute inset-0 grid place-items-center bg-gradient-to-br from-pg-secondary to-pg-primary text-4xl font-extrabold text-white/80">{initials(member.name)}</span>;
}
