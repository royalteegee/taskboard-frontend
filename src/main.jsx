import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { TasksProvider } from "./context/TasksContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <TasksProvider>
          <App />
        </TasksProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>
);
