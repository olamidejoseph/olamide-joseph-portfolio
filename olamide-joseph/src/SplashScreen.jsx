import { useEffect, useState } from "react";
import "./splashscreen.css";

const fallingDrops = Array.from({ length: 12 }, (_, index) => ({
  id: index,
  x: (index * 41 + 7) % 100,
  delay: 0.2 + ((index * 17) % 23) / 16,
  duration: 2.8 + ((index * 13) % 18) / 8,
  size: index % 4 === 0 ? 3 : 2,
}));

export default function SplashScreen({ children }) {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setLeaving(true), 6800);
    const removeTimer = window.setTimeout(() => setVisible(false), 8250);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  return (
    <>
      <div className={`unseen-site ${leaving ? "unseen-site--revealing" : ""}`}>
        {children}
      </div>
      {visible && (
        <div
          className={`unseen-screen ${leaving ? "unseen-screen--leaving" : ""}`}
          role="status"
          aria-label="Entering Olamide Joseph"
        >
          <div className="unseen-grain" aria-hidden="true" />
          <header className="unseen-topline">
            <span className="unseen-brand"><span className="unseen-brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none" focusable="false"><path d="M10 10h11v19H10z" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" /><path d="M18 10h13v14c0 3.3-2.1 5-5.4 5H24" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /><path d="M7 6h5M28 34h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg></span> OLAMIDE JOSEPH</span>
            <span className="unseen-edition">AN EXPLORATION OF WHAT LIES BENEATH</span>
            <span className="unseen-serial">EST. 001</span>
          </header>

          <main className="unseen-stage">
            <div className="unseen-index"><span>01</span> / A STUDY IN POSSIBILITY</div>

            <div className="unseen-typography" aria-label="Not everything is visible">
              <span className="unseen-line unseen-line--one">NOT</span>
              <span className="unseen-line unseen-line--two">EVERYTHING</span>
              <span className="unseen-line unseen-line--three">
                <span className="unseen-is">IS</span>
                <span className="unseen-italic">VISIBLE<span className="unseen-period">.</span></span>
              </span>
            </div>

            <div className="unseen-depth-scene" aria-label="There’s more beneath the surface">
              <span className="unseen-surface" aria-hidden="true" />
              <span className="unseen-impact unseen-impact--one" aria-hidden="true" />
              <span className="unseen-impact unseen-impact--two" aria-hidden="true" />
              <span className="unseen-impact unseen-impact--three" aria-hidden="true" />
              <div className="unseen-depth-line">THERE’S MORE BENEATH THE SURFACE.</div>
            </div>

            <div className="unseen-caption">
              <span className="unseen-caption-rule" />
              <span>LOOK BEYOND THE OBVIOUS</span>
              <span className="unseen-caption-number">001 — 026</span>
            </div>

            <div className="unseen-progress" aria-hidden="true">
              <span className="unseen-progress-label">INITIALIZING EXPERIENCE</span>
              <span className="unseen-progress-track"><i /></span>
              <span className="unseen-progress-value">001 / 100</span>
            </div>
          </main>

          <footer className="unseen-bottomline">
            <span>THOUGHT / FORM / EXPRESSION</span>
            <span className="unseen-enter">AN OPENING INTO THE UNSEEN <b>↗</b></span>
            <span>PLEASE ENTER</span>
          </footer>
        </div>
      )}
    </>
  );
}
