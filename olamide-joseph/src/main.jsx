import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import SplashScreen from "./SplashScreen.jsx";
import "./styles.css";

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("OLAMIDE JOSEPH failed to render:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="app-error-fallback" role="alert">
          <p className="eyebrow">OLAMIDE JOSEPH / SYSTEM NOTICE</p>
          <h1>Something interrupted the experience.</h1>
          <p>The page could not finish loading. Please reload and try again.</p>
          <button type="button" onClick={() => window.location.reload()}>
            RELOAD OLAMIDE JOSEPH
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <SplashScreen>
        <App />
      </SplashScreen>
    </AppErrorBoundary>
  </React.StrictMode>
);
