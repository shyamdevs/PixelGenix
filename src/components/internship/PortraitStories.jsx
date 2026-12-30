"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import "./portraits.css";

export default function PortraitStories({ stories, heading }) {
  const [index, setIndex] = useState(0);
  const total = stories.length;
  const active = index % total;
  const person = stories[active];
  return (
    <section className="ix-pad pg-stories" aria-label="Intern success stories">
      <div className="ix-label">Intern success stories</div>
      <div className="pg-intro">
        <h2>
          {heading || (
            <>
              In their <em>words.</em>
            </>
          )}
        </h2>
        {total > 1 && (
          <div className="pg-pages">
            <button
              type="button"
              aria-label="Previous story"
              onClick={() => setIndex((active + total - 1) % total)}
            >
              <ArrowLeft />
            </button>
            <span>
              {active + 1} / {total}
            </span>
            <button
              type="button"
              aria-label="Next story"
              onClick={() => setIndex((active + 1) % total)}
            >
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <article className="pg-story" key={person.id}>
          <img src={person.photo} alt={person.name} loading="lazy" />
          <div>
            <h3>{person.name}</h3>
            <p>{person.title}</p>
            <blockquote>“{person.feedback}”</blockquote>
          </div>
        </article>
      </div>
    </section>
  );
}
