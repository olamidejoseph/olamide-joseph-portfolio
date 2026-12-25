import { useEffect, useState } from "react";
import "./splashscreen.css";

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
            <span className="unseen-brand"><i /> OLAMIDE JOSEPH</span>
            <span className="unseen-edition">AN EXPLORATION OF WHAT LIES BENEATH</span>
            <span className="unseen-serial">EST. 001</span>
          </header>

          <main className="unseen-stage">
            <div className="unseen-crystal" aria-hidden="true">
              <span className="crystal-frame crystal-frame--outer" />
              <span className="crystal-frame crystal-frame--middle" />
              <span className="crystal-frame crystal-frame--inner" />
              <span className="crystal-axis crystal-axis--horizontal" />
              <span className="crystal-axis crystal-axis--vertical" />
              <span className="crystal-axis crystal-axis--diagonal-a" />
              <span className="crystal-axis crystal-axis--diagonal-b" />
              <i className="crystal-node crystal-node--one" />
              <i className="crystal-node crystal-node--two" />
              <i className="crystal-node crystal-node--three" />
              <i className="crystal-node crystal-node--four" />
              <i className="crystal-star crystal-star--one" />
              <i className="crystal-star crystal-star--two" />
              <i className="crystal-star crystal-star--three" />
              <span className="crystal-core" />
            </div>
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
              <span className="unseen-drop" aria-hidden="true" />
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

          <div className="unseen-curtain unseen-curtain--left" />
          <div className="unseen-curtain unseen-curtain--right" />
        </div>
      )}
    </>
  );
}
