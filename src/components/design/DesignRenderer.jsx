"use client";

import { PopupProvider } from "./popups/PopupContext";
import SectionView from "./SectionView";

export default function DesignRenderer({ design, pageContent = {} }) {
  return (
    <PopupProvider popups={design?.popups || []}>
      <div className="ds-root">
        {(design?.sections || [])
          .filter((section) => section.enabled !== false)
          .map((section) => (
            <SectionView
              key={section.id}
              section={section}
              pageContent={pageContent}
            />
        
          ))}
      </div>
    </PopupProvider>
  );
}
