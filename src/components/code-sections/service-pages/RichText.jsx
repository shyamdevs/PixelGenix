"use client";

import { Fragment } from "react";
import { Mark, MarkerText } from "../../kokonutui/marker-text";

// Tiny markup for important words inside content strings (see ./content/*.js):
//   ==highlight==   __underline__   ((circle))   [[box]]
const PATTERN = /==(.+?)==|__(.+?)__|\(\((.+?)\)\)|\[\[(.+?)\]\]/g;
const TYPES = ["highlight", "underline", "circle", "box"];

export const plain = text => String(text || "").replace(PATTERN, (_all, a, b, c, d) => a || b || c || d);

export default function RichText({ text, as: Tag = "p", className = "" }) {
  if (text != null && typeof text !== "string") return <Tag className={className}>{text}</Tag>; // JSX / numbers: render as-is
  const source = String(text || "");
  const nodes = []; let last = 0; let match;
  PATTERN.lastIndex = 0;
  while ((match = PATTERN.exec(source))) {
    if (match.index > last) nodes.push(source.slice(last, match.index));
    const group = match.slice(1).findIndex(Boolean);
    nodes.push(<Mark key={match.index} type={TYPES[group]}>{match[group + 1]}</Mark>);
    last = match.index + match[0].length;
  }
  if (!nodes.length) return <Tag className={className}>{source}</Tag>;
  if (last < source.length) nodes.push(source.slice(last));
  return <MarkerText as={Tag} className={className}>{nodes.map((node, i) => <Fragment key={i}>{node}</Fragment>)}</MarkerText>;
}