"use client";

import { Fragment } from "react";
import { PopupProvider } from "./popups/PopupContext";
import SectionView from "./SectionView";
import CoverUnder from "../public/webdev/CoverUnder";

/** insertAfter: optional node rendered right after the first section (the hero), e.g. the Web Development scroll showcase. */
export default function DesignRenderer({ design, pageContent = {}, insertAfter = null }) {
  return (
    <PopupProvider popups={design?.popups || []}>
      <div className="ds-root">
        {(design?.sections || [])
          .filter((section) => section.enabled !== false)
          .map((section, index) => (
            <Fragment key={section.id}>
              {index === 0 && insertAfter ? <CoverUnder><SectionView section={section} pageContent={pageContent} /></CoverUnder> : <SectionView section={section} pageContent={pageContent} />}
              {index === 0 && insertAfter}
            </Fragment>
          ))}
      </div>
    </PopupProvider>
  );
}
