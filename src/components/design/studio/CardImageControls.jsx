"use client";
import { ColorField, Range, Seg } from "./controls";

const FIT = [["cover", "Fill (crop)"], ["contain", "Whole image"], ["fill", "Stretch"]];
const POSITION = [["top", "Top"], ["center", "Center"], ["bottom", "Bottom"], ["left", "Left"], ["right", "Right"]];

/** Image frame settings shared by every card in a Card grid block. */
export default function CardImageControls({ props, onChange }) {
  return <div className="space-y-4 rounded-xl border border-pg-secondary/30 bg-pg-bg-soft p-3">
    <p className="font-mono text-[9px] font-bold tracking-[1.4px] text-pg-secondary-ink">CARD IMAGE DESIGN</p>
    <Range label="Image height (0 = full image, no crop)" value={props.imgHeight ?? 176} min={0} max={600} step={8} unit="px" onChange={imgHeight => onChange({ imgHeight }, "ih")} />
    <Seg label="Fit inside the frame" value={props.imgFit || "cover"} onChange={imgFit => onChange({ imgFit })} options={FIT} />
    <Seg label="Focus (which part stays visible)" value={props.imgPosition || "center"} onChange={imgPosition => onChange({ imgPosition })} options={POSITION} />
    <ColorField label="Frame background (visible around the image)" value={props.imgBg} onChange={imgBg => onChange({ imgBg })} />
    <Range label="Space inside frame" value={props.imgPad || 0} min={0} max={80} step={2} unit="px" onChange={imgPad => onChange({ imgPad }, "ip")} />
    <p className="text-[10px] leading-4 text-pg-muted">Tip: if a picture is cut, set height to 0, or choose <b>Whole image</b> and pick a frame background.</p>
  </div>;
}
