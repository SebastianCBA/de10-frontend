import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import config from "./config";
import { useAuth } from "./AuthContext";

export default function QRCodeModal({ endpoint, name, onClose }) {
  const { token } = useAuth();
  const dialogRef = useRef(null);
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = "";
    setImage("");
    setError("");

    async function load() {
      try {
        const response = await axios.get(config.apiBaseUrl + endpoint, {
          headers: { Authorization: `Bearer ${token}`, Accept: "image/png, application/json" },
          responseType: "blob",
          signal: controller.signal,
          timeout: 20000,
        });
        if (controller.signal.aborted) return;
        if (response.data.type !== "image/png") throw new Error("Invalid image");
        objectUrl = URL.createObjectURL(response.data);
        setImage(objectUrl);
      } catch (err) {
        if (controller.signal.aborted) return;
        const status = err.response?.status;
        setError(status === 422 ? "Configurá un subdominio válido para tu tienda antes de generar el código QR."
          : status === 401 ? "Tu sesión venció. Volvé a iniciar sesión."
          : status === 404 ? "No encontramos la tienda o el producto."
          : "No pudimos generar el código QR. Intentá nuevamente.");
      }
    }

    if (token) load();
    else setError("Iniciá sesión para ver el código QR.");

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [endpoint, token, attempt]);

  const filename = "qr-" + (name || "de10").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") + ".png";

  return (
    <dialog ref={dialogRef} className="border-0 rounded-3 shadow p-0"
      style={{ width: "min(420px, calc(100vw - 24px))", maxHeight: "90dvh", overflow: "auto" }}
      aria-labelledby="qr-modal-title"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="modal-content">
        <div className="modal-header d-flex align-items-center justify-content-between px-3 py-3 border-bottom">
          <h5 className="modal-title" id="qr-modal-title"><i className="bi bi-qr-code me-2" aria-hidden="true" />Código QR</h5>
          <button type="button" className="btn-close ms-auto" aria-label="Cerrar" onClick={onClose} autoFocus />
        </div>
        <div className="modal-body text-center p-3">
          <h6 className="mb-3 text-break">{name}</h6>
          {error ? (
            <div className="alert alert-warning" role="alert">
              {error}
              <div><button type="button" className="btn btn-sm btn-outline-secondary mt-2" onClick={() => setAttempt(n => n + 1)}>Reintentar</button></div>
            </div>
          ) : image ? (
            <>
              <img src={image} alt={`Código QR de ${name}`} width="600" height="600"
                style={{ width: "100%", maxWidth: 300, height: "auto", background: "#fff" }} />
              <p className="small text-muted mt-2 mb-0">Escaneá el código para abrir el enlace público.</p>
            </>
          ) : (
            <div className="py-5" role="status">
              <span className="spinner-border text-secondary" aria-hidden="true" />
              <p className="mt-2 mb-0">Generando código QR…</p>
            </div>
          )}
        </div>
        <div className="modal-footer border-top p-3 d-flex flex-wrap gap-2">
          {image && <a href={image} download={filename} className="btn btn-primary"><i className="bi bi-download me-2" aria-hidden="true" />Descargar PNG</a>}
          <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </dialog>
  );
}
