import { useEffect, useState } from "react";
import "./splashscreen.css";

export default function SplashScreen({ children }) {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setLeaving(true), 5500);
    const removeTimer = window.setTimeout(() => setVisible(false), 6100);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  return (
    <>
      {children}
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
            <div className="unseen-orbit" aria-hidden="true">
              <span className="unseen-orbit-ring" />
              <span className="unseen-orbit-core" />
              <span className="unseen-orbit-cross unseen-orbit-cross--h" />
              <span className="unseen-orbit-cross unseen-orbit-cross--v" />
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
