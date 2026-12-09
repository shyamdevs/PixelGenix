"use client";
import { Plus, Trash2 } from "lucide-react";
import { uid } from "./pageBuilder";
import FieldValueInput from "./FieldValueInput";
export default function SectionCardsEditor({ section, onChange, token }) {
  const update = (id, key, value) => onChange({ cards: section.cards.map(card => card.id === id ? { ...card, values: { ...(card.values || {}), [key]: value } } : card) });
  const add = () => onChange({ cards: [...section.cards, { id: uid(), values: {} }] });
  const remove = id => onChange({ cards: section.cards.filter(card => card.id !== id) });
  return <section className="space-y-3 rounded-xl border border-pg-primary/10 bg-pg-bg-soft p-3 sm:p-4">
    <div className="flex items-center justify-between"><div><h4 className="text-xs font-extrabold text-pg-primary">Card items</h4><p className="mt-1 text-[10px] text-pg-muted">Each card uses the fields defined above.</p></div><button onClick={add} className="inline-flex items-center gap-1 rounded-lg bg-pg-bg px-3 py-2 text-[10px] font-bold text-pg-secondary-ink"><Plus size={13} />Add card</button></div>
    {section.cards.map((card, index) => <article key={card.id} className="space-y-3 rounded-xl border border-pg-primary/10 bg-white p-3">
      <div className="flex items-center justify-between"><span className="text-[10px] font-bold text-pg-muted">CARD {index + 1}</span><button onClick={() => remove(card.id)} className="text-red-500"><Trash2 size={14} /></button></div>
      {section.cardFields.map(field => <label key={field.id} className="block text-[10px] font-semibold text-pg-muted">{field.label}{field.helpText && <span className="ml-1 font-normal text-pg-muted">— {field.helpText}</span>}<FieldValueInput field={field} value={card.values?.[field.key]} token={token} onChange={value => update(card.id, field.key, value)} /></label>)}
      {!section.cardFields.length && <p className="text-xs text-pg-muted">Add card fields above to start filling this card.</p>}
    </article>)}
    {!section.cards.length && <p className="rounded-lg border border-dashed border-pg-primary/20 p-5 text-center text-[11px] text-pg-muted">No cards yet. Add a card to begin.</p>}
  </section>;
}
