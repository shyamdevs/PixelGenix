import "./profileLoader.css";

export default function ProfileLoader() {
  return (
    <div className="pg-pass" role="status" aria-live="polite">
      <div className="pg-pass-stage" aria-hidden="true">
        <div className="pg-pass-halo" />
        <div className="pg-pass-shade" />
        <div className="pg-pass-swing">
          <div className="pg-pass-card">
            <svg className="pg-pass-waves" viewBox="0 0 280 176" fill="none">
              {Array.from({ length: 25 }, (_, i) => (
                <path
                  key={i}
                  d={`M-25 ${90 + i * 5} C70 ${210 + i * 3} 175 ${25 + i * 7} 310 ${78 + i * 4}`}
                  stroke="currentColor"
                  strokeWidth=".65"
                />
              ))}
            </svg>
            <div className="pg-pass-slot" />
            <div className="pg-pass-word">
              PIXEL<span>Genix</span>
            </div>
            <div className="pg-pass-chip">
              {[0, 1, 2, 3].map((i) => (
                <i key={i} />
              ))}
            </div>
            <div className="pg-pass-photo">
              <i />
              <b />
            </div>
            <div className="pg-pass-data">
              <i />
              <i />
              <i />
            </div>
            <div className="pg-pass-code" />
            <div className="pg-pass-glint" />
          </div>
          <div className="pg-pass-strap">
            <i />
          </div>
          <div className="pg-pass-lens">
            <i />
          </div>
        </div>
      </div>
      <div className="pg-pass-title">
        Loading your profile
        <span aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </div>
    </div>
  );
}
