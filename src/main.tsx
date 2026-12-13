import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Set before the first paint so a saved dark mode does not flash light.
document.documentElement.dataset.theme = localStorage.getItem("bokaro-leads-theme") === "dark" ? "dark" : "light";

createRoot(document.getElementById("root")!).render(<App />);
