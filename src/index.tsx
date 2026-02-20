import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { SidePanel } from "./components/SidePanel";

const root = ReactDOM.createRoot(
  document.querySelector("#root") as HTMLElement,
);
root.render(
  <React.StrictMode>
    <SidePanel />
  </React.StrictMode>,
);
