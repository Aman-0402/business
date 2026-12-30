import { createRoot } from "react-dom/client";
import App from "./App";
import InstallPrompt from "./InstallPrompt";
import Splash from "./Splash";
import { checkOnOpen } from "./update";
import "./index.css";

// Set before the first paint so a saved dark mode does not flash light.
document.documentElement.dataset.theme = localStorage.getItem("bokaro-leads-theme") === "dark" ? "dark" : "light";

createRoot(document.getElementById("root")!).render(<><App /><Splash /><InstallPrompt /></>);

// Live site only: lets the installed app open without a signal.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`);
  void checkOnOpen();
  // A new version took over while the page was open: App offers a refresh. Not on the first install.
  const hadWorker = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadWorker) window.dispatchEvent(new Event("app-updated"));
  });
}
