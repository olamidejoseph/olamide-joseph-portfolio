import { useEffect, useState } from "react";
import "./splashscreen.css";

export default function SplashScreen({ children }) {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setLeaving(true), 2500);
    const removeTimer = window.setTimeout(() => setVisible(false), 3200);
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
          <div className="unseen-center">
            <div className="unseen-monogram" aria-hidden="true">OJ</div>
            <div className="unseen-divider" aria-hidden="true"><i /></div>
            <p className="unseen-name">OLAMIDE JOSEPH</p>
            <p className="unseen-tagline">THINK BEYOND THE BOX.</p>
          </div>
          <div className="unseen-bottomline">
            <span>PORTFOLIO / 2026</span>
            <span>ENGINEERING × DIGITAL EXPERIENCE</span>
          </div>
        </div>
      )}
    </>
  );
}
