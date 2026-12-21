import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

// El widget se carga una sola vez por tienda pública, luego de validar la tienda
// con la API de de10. No se instala en el dashboard ni en la landing.
const WIDGET_ID = "wgt_bnmtyqcxfugfnsux9dskjygyrsqnjg6k";
const WIDGET_SRC = "https://ai.digimates.com.ar/widget/digimates-chat.js?v=20261221-mobile2";

export default function DotiWidget({ subdomain, pantryId }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!subdomain) return;

    const handleDotiNavigation = (event) => {
      const url = event.detail?.url;
      if (typeof url !== "string") return;

      let destination;
      try {
        destination = new URL(url, window.location.href);
      } catch {
        return;
      }

      // Only handle product details from the current store; never allow
      // the widget to navigate the SPA to another tenant or external site.
      if (destination.origin !== window.location.origin ||
          !new RegExp("^/producto/[0-9]+/[a-z0-9-]+/?$").test(destination.pathname) ||
          destination.search || destination.hash) {
        return;
      }

      event.preventDefault();
      navigate(destination.pathname);
    };

    window.addEventListener("de10:doti:navigate", handleDotiNavigation);
    return () => window.removeEventListener("de10:doti:navigate", handleDotiNavigation);
  }, [subdomain, navigate]);
  useEffect(() => {
    if (!subdomain || !Number.isSafeInteger(Number(pantryId)) || Number(pantryId) <= 0) return;

    // Datos de contexto disponibles para la integración futura con MateClaw.
    // No son una prueba de identidad: el backend debe verificar el origen y la tienda.
    const context = Object.freeze({ subdomain, pantry_id: Number(pantryId) });
    window.__DE10_DOTI_STORE__ = context;

    const script = document.createElement("script");
    script.src = WIDGET_SRC;
    script.defer = true;
    script.dataset.widgetId = WIDGET_ID;
    script.dataset.storeSubdomain = subdomain;
    script.dataset.storePantryId = String(pantryId);
    script.dataset.de10Doti = "1";
    document.body.appendChild(script);

    return () => {
      // El script original monta un Shadow DOM propio y no expone un método
      // de destrucción. No retirar el script al navegar dentro de la tienda.
      if (window.__DE10_DOTI_STORE__ === context) {
        delete window.__DE10_DOTI_STORE__;
      }
    };
  }, [subdomain, pantryId]);

  return null;
}
