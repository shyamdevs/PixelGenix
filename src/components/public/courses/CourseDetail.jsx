"use client";
import CourseHero from "./CourseHero";
import { Reviews, Certificates, Curriculum, Faq } from "./CourseSections";
export default function CourseDetail({ course, onClose }) {
  const p = course.page || {};
  return <div className="min-h-screen bg-pg-bg-soft">
    <style>{`@supports (animation-timeline:view()){@media (prefers-reduced-motion:no-preference){.cd-rise{animation:cd-rise linear both;animation-timeline:view();animation-range:entry 0% entry 35%}}}@keyframes cd-rise{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}`}</style>
    <button onClick={onClose} className="fixed right-4 top-4 z-10 rounded-full bg-white px-4 py-2 text-sm font-bold shadow">Close</button>
    <CourseHero course={course} />
    <Reviews p={p} />
    <Certificates p={p} />
    <Curriculum p={p} />
    <Faq p={p} />
  </div>;
}
