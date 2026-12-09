"use client";
import AboutHero from "./about/AboutHero";
import AboutStory from "./about/AboutStory";
import TeamExpand from "./about/TeamExpand";
import AboutFounder from "./about/AboutFounder";
import AboutReviews from "./about/AboutReviews";
import { AboutCta, AboutProcess, AboutServices, AboutValues } from "./about/AboutBlocks";

/**
 * The whole About page in one piece. It is only the fallback: the normal way is the "About Us page" code page
 * (server/src/code-pages/pages/about.js), which puts each part below into Design Studio as its own editable section.
 * `preview` is the Design Studio version (fixed heights, no pinned scroll: the studio frame has an auto height).
 */
export default function AboutPage({ team = [], story = [], whatWeDo = [], reviews = [], founder, founders = [], founderSettings, preview = false }) {
  const content = { team, story, whatWeDo, reviews, founder, founders, founderSettings };
  return <>
    <AboutHero pageContent={content} editing={preview} />
    <AboutStory pageContent={content} editing={preview} />
    <AboutServices pageContent={content} editing={preview} />
    <AboutValues />
    <AboutFounder pageContent={content} editing={preview} />
    <TeamExpand pageContent={content} editing={preview} />
    <AboutProcess />
    <AboutReviews pageContent={content} editing={preview} />
    <AboutCta />
  </>;
}
