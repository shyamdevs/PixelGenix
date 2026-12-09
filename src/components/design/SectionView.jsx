"use client";
import Animated from "./Animated";
import BlockView from "./BlockView";
import { sectionTheme, themeVars } from "./sectionStyle";
import { triggerProps, usePopup } from "./popups/PopupContext";

const PlainColumn = ({ children }) => <div className="ds-col">{children}</div>;
const Pass = ({ children }) => children;
const OWN_POPUPS = ["cards", "steps", "form"]; // these handle popups per card themselves
const spaceStyle = s => (s ? { padding: `${s.t || 0}px ${s.r || 0}px ${s.b || 0}px ${s.l || 0}px` } : undefined);

/** One Design Studio section. `edit` (admin only) injects selection / drag-and-drop chrome around it. */
export default function SectionView({ section, edit, pageContent = {} }) {
  const cols = Math.min(4, Math.max(1, section.columns || 1));
  const blocks = section.blocks || [];
  const { open } = usePopup();
  const SectionChrome = edit?.Section || Pass;
  const BlockChrome = edit?.Block || Pass;
  const Column = edit?.Column || PlainColumn;
  const stagger = section.stagger || 0;
  const pad = section.paddingY ?? 80;
  const theme = sectionTheme(section);
  const px = section.paddingX;
  const padX = px === undefined ? "clamp(16px,4cqw,32px)" : `clamp(${Math.round(px * 0.4)}px, ${(px / 12.8).toFixed(2)}cqw, ${px}px)`;
  const columns = Array.from({ length: cols }, (_, c) => blocks.filter(block => Math.min(block.col || 0, cols - 1) === c));
  return <SectionChrome section={section}>
    <Animated key={`s${edit?.replayKey || 0}`} anim={section.anim} instant={Boolean(edit)} replayKey={edit?.replayKey}>
      <section className="relative overflow-hidden supports-[overflow:clip]:overflow-clip" style={{ ...themeVars(section), background: theme.bg, minHeight: section.minHeight ? `${section.minHeight}px` : undefined, display: "flex", alignItems: "center" }}>
        {section.bgImage?.url && <>{section.bgImage.kind === "video" ? <video src={section.bgImage.url} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" /> : <img src={section.bgImage.url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}<div className="absolute inset-0 bg-pg-night" style={{ opacity: (section.overlay ?? 40) / 100 }} /></>}
        <div className="relative mx-auto w-full" style={{ maxWidth: section.maxWidth || 1200, paddingInline: padX, paddingBlock: `clamp(${Math.round(pad * 0.5)}px, ${(pad / 12.8).toFixed(2)}cqw, ${pad}px)` }}>
          <div className="ds-grid" style={{ "--ds-cols": cols, "--ds-cols-tab": Math.min(cols, 2), "--ds-cols-mob": 1, "--ds-gap": `${section.gap ?? 24}px`, alignItems: section.valign === "center" ? "center" : "start" }}>
            {columns.map((list, c) => <Column key={c} section={section} col={c}>
              {list.map(block => <BlockChrome key={block.id} section={section} block={block}>
                <Animated key={`b${edit?.replayKey || 0}`} anim={{ ...block.anim, delay: (block.anim?.delay || 0) + blocks.indexOf(block) * stagger }} instant={Boolean(edit)} replayKey={edit?.replayKey}>
                  <div style={spaceStyle(block.space)} className={block.popupId && !edit && !OWN_POPUPS.includes(block.type) ? "cursor-pointer" : undefined} {...(block.popupId && !edit && !OWN_POPUPS.includes(block.type) ? { ...triggerProps(open, block.popupId, false), onClick: undefined, onClickCapture: event => { event.preventDefault(); event.stopPropagation(); open(block.popupId); } } : {})}><BlockView block={block} editing={Boolean(edit)} pageContent={pageContent} /></div>
                </Animated>
              </BlockChrome>)}
            </Column>)}
          </div>
        </div>
      </section>
    </Animated>
  </SectionChrome>;
}
