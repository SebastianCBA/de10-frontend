import { useEffect } from "react";

// El widget se carga una sola vez por tienda pública, luego de validar la tienda
// con la API de de10. No se instala en el dashboard ni en la landing.
const WIDGET_ID = "wgt_bnmtyqcxfugfnsux9dskjygyrsqnjg6k";
const WIDGET_SRC = "https://ai.digimates.com.ar/widget/digimates-chat.js?v=1796849571";

export default function DotiWidget({ subdomain, pantryId }) {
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
