"use client";
import { useEffect, useState } from "react";
import { getLearn } from "../../../lib/learnCache";
import CourseCard from "./CourseCard";
import CourseDetail from "./CourseDetail";
import PageRevealSheet from "../PageRevealSheet";

/** The "IT courses" / "Non-IT courses" page: every course of that category, newest first. */
export default function CategoryCourses({ category }) {
  const [courses, setCourses] = useState([]);
  const [note, setNote] = useState("");
  const [openId, setOpenId] = useState("");
  useEffect(() => { getLearn("/learn/courses").then(setCourses).catch(e => setNote(e.message)); }, []);
  const list = courses.filter(c => c.category === category).sort((a, b) => (a._id < b._id ? 1 : -1));
  const opened = list.find(c => c._id === openId);
  return <div className="mx-auto max-w-6xl px-5 py-14">
    <h1 className="mb-10 text-4xl font-extrabold text-pg-primary">{category === "it" ? "IT" : "Non-IT"} courses</h1>
    {note && <p role="status" className="mb-6 text-center text-sm text-red-600">{note}</p>}
    {!list.length ? <p className="text-sm text-pg-muted">Coming soon.</p>
      : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{list.map(c => <CourseCard key={c._id} course={c} onOpen={() => setOpenId(c._id)} />)}</div>}
    {opened && <PageRevealSheet key={opened._id} label={opened.name} onClose={() => setOpenId("")}>
      {({ close }) => <CourseDetail course={opened} onClose={close} />}
    </PageRevealSheet>}
  </div>;
}
