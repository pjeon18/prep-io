import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource-variable/figtree";
import "./styles/app.css";
import { MotionConfig } from "framer-motion";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </React.StrictMode>,
);
