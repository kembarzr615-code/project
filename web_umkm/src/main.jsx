import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import Admin from "./Admin.jsx";
import OrderForm from "./OrderForm.jsx";
import Customer from "./Customer.jsx";

function Root() {
  const hash = window.location.hash;
  if (hash.startsWith("#/admin")) return <Admin />;
  if (hash.startsWith("#/akun")) return <Customer />;
  if (hash.startsWith("#/pesan")) return <OrderForm />;
  return <App />;
}

window.addEventListener("hashchange", () => window.location.reload());

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Root />
  </StrictMode>
);