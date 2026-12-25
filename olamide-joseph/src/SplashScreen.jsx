import { useEffect, useState } from "react";
import "./splashscreen.css";

const fallingDrops = Array.from({ length: 26 }, (_, index) => ({
  id: index,
  x: (index * 41 + 7) % 100,
  delay: 0.12 + ((index * 17) % 23) / 20,
  duration: 1.15 + ((index * 13) % 18) / 10,
  size: index % 6 === 0 ? 5 : index % 3 === 0 ? 4 : 3,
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
          <div className="unseen-rain" aria-hidden="true">
            {fallingDrops.map((drop) => (
              <span
                className="unseen-rain-drop"
                key={drop.id}
                style={{
                  "--drop-x": `${drop.x}%`,
                  "--drop-delay": `${drop.delay}s`,
                  "--drop-duration": `${drop.duration}s`,
                  "--drop-size": `${drop.size}px`,
                }}
              />
            ))}
          </div>

          <header className="unseen-topline">
            <span className="unseen-brand"><i /> OLAMIDE JOSEPH</span>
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
