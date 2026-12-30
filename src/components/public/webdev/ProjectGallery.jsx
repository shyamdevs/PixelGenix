"use client";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Eye, X } from "lucide-react";
import { featuredTypeOf, typeOfSlug } from "./webProjectsConfig";
import "./projectGallery.css";

export function ProjectCaption({ project, children }) {
  return <span className="px-case-caption">
    <strong>{children || project.title}</strong>
    {project.summary && <span>{project.summary}</span>}
  </span>;
}

export default function ProjectGallery({ project, close }) {
  const dialog = useRef(null), start = useRef(null);
  const [index, select] = useState(0);
  const title = useId();
  const images = [...new Set([project.image, ...(project.gallery || [])].map(m=>m?.url).filter(Boolean))];
  const count = images.length;
  function move(step) { select(i=>(i+step+count)%count); }
  useLayoutEffect(()=>{
    const node = dialog.current;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    node.showModal();
    return ()=>{node.close();root.style.overflow=overflow;};
  },[]);
  const description = project.longDescription || project.summary;
  return createPortal(<dialog ref={dialog} className="px-case" aria-labelledby={title} data-lenis-prevent=""
    onCancel={e=>{e.preventDefault();close();}} onKeyDown={e=>{
      if(e.key==="ArrowLeft") move(-1);
      if(e.key==="ArrowRight") move(1);
    }}>
    <div className="px-case-top"><button type="button" aria-label="Close project" onClick={close}><X size={21}/></button></div>
    <div className="px-case-layout">
      <div className="px-case-stage" onPointerDown={e=>{if(e.isPrimary && !e.target.closest("button")) start.current=[e.clientX,e.clientY]}}
        onPointerCancel={()=>{start.current=null}} onPointerUp={e=>{
          if(!start.current) return;
          const [x,y]=start.current;
          start.current=null;
          if(Math.abs(e.clientX-x)>Math.max(45,Math.abs(e.clientY-y))) move(e.clientX<x?1:-1);
        }}>
        <img key={images[index]} src={images[index]} draggable={false} alt={project.title+" screenshot "+(index+1)}/>
        {count>1 && <div className="px-case-nav">
          <button type="button" aria-label="Previous screenshot" onClick={()=>move(-1)}><ArrowLeft size={18}/></button>
          <span aria-live="polite">{index+1} / {count}</span>
          <button type="button" aria-label="Next screenshot" onClick={()=>move(1)}><ArrowRight size={18}/></button>
        </div>}
      </div>
      <aside>
        <h2 id={title}>{project.title}</h2>
        <div className="px-case-panel">
          {count>1 && <div className="px-case-thumbs">
            {images.map((src,i)=><button type="button" key={src} aria-pressed={i===index}
              aria-label={"Show screenshot "+(i+1)} onClick={()=>select(i)}>
              <img src={src} loading="lazy" alt=""/>
            </button>)}
          </div>}
          <b>From PIXELGenix</b>
          <div>{typeOfSlug(featuredTypeOf(project))?.label} · {count} {count===1?"image":"images"}</div>
        </div>
        {project.liveUrl && <a className="px-case-live" href={project.liveUrl} target="_blank" rel="noopener noreferrer"><Eye size={18}/> Live Preview</a>}
        {description && <p>{description}</p>}
      </aside>
    </div>
  </dialog>,document.body);
}
