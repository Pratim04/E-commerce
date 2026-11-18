import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import showConsoleWarning from "./utils/consoleWarning";
import disableNumberScroll from "./utils/disableNumberScroll";

showConsoleWarning();
disableNumberScroll();

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
