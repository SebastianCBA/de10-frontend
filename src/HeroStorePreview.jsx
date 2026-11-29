import { useEffect, useState } from "react";
import axios from "axios";
import config from "./config";
import "./assets/HeroStorePreview.css";

const storeUrl = "https://arielajoyas.de10.app";

function imageUrl(product) {
  const src = product.imagen || product.galeria?.[0];
  if (typeof src !== "string" || !src.trim()) return "/images/no-image.jpg";
  return /^https?:\/\//i.test(src) ? src : `${config.imageBaseUrl}/${src}`;
}

function displayPrice(product) {
  const base = Number(product.precio ?? 0);
  const variants = Array.isArray(product.variantes) ? product.variantes : [];
  const prices = [base, ...variants.map(v => Number(v.precio ?? v.price ?? base))].filter(Number.isFinite);
  return prices.length ? new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(Math.min(...prices)) : "";
}

function Feature({ className, icon, title, detail }) {
  return (
    <div className={`de10-preview-feature ${className}`}>
      <span className="de10-preview-feature-icon"><i className={`bi ${icon}`} aria-hidden="true" /></span>
      <span><strong>{title}</strong><small>{detail}</small></span>
    </div>
  );
}

export default function HeroStorePreview() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    axios.get(`${config.apiBaseUrl}/tienda/arielajoyas/productos-inicio`, {
      signal: controller.signal, timeout: 8000,
    }).then(({ data }) => {
      if (!controller.signal.aborted) setProducts(Array.isArray(data?.data) ? data.data.slice(0, 4) : []);
    }).catch(() => {}).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, []);

  return (
    <div className="de10-hero-preview">
      <div className="de10-preview-halo" aria-hidden="true" />
      <div className="de10-preview-phone">
        <div className="de10-preview-screen">
          <div className="de10-preview-status" aria-hidden="true">
            <span>9:41</span><span className="de10-preview-notch" /><span><i className="bi bi-reception-4 me-1" /><i className="bi bi-battery-full" /></span>
          </div>
          <div className="de10-preview-shopbar">
            <span className="de10-preview-shopicon"><i className="bi bi-shop" aria-hidden="true" /></span>
            <div><strong>Ariela Joyas</strong><small>Tienda online</small></div>
            <i className="bi bi-cart3 ms-auto" aria-hidden="true" />
          </div>
          <div className="de10-preview-intro">
            <strong>Descubrí nuestros productos</strong>
            <span>Elegí lo que más te guste</span>
          </div>
          <div className="de10-preview-grid">
            {products.map(product => (
              <div className="de10-preview-product" key={product.id}>
                <img src={imageUrl(product)} alt="" width="120" height="92" onError={event => { event.currentTarget.onerror = null; if (!event.currentTarget.src.endsWith("/images/no-image.jpg")) event.currentTarget.src = "/images/no-image.jpg"; }} />
                <div><span>{product.nombre || "Producto"}</span><strong>{displayPrice(product)}</strong></div>
              </div>
            ))}
            {!products.length && (
              <div className="de10-preview-empty">
                <i className="bi bi-bag-heart" aria-hidden="true" />
                <span>{loading ? "Cargando catálogo…" : "Explorá el catálogo online"}</span>
              </div>
            )}
          </div>
          <a className="de10-preview-visit" href={storeUrl} target="_blank" rel="noopener noreferrer">
            <i className="bi bi-shop me-2" aria-hidden="true" />Ver tienda real<i className="bi bi-arrow-up-right ms-2" aria-hidden="true" />
          </a>
          <div className="de10-preview-homebar" aria-hidden="true" />
        </div>
      </div>
      <Feature className="de10-preview-qr" icon="bi-qr-code" title="Tu tienda con QR" detail="Compartila donde quieras" />
      <Feature className="de10-preview-cart" icon="bi-cart-check" title="Carrito de compras" detail="Simple y sin comisiones" />
      <Feature className="de10-preview-wa" icon="bi-whatsapp" title="Pedidos por WhatsApp" detail="Directo a tu negocio" />
      <div className="de10-preview-caption">Vista ilustrativa con productos de una tienda real</div>
    </div>
  );
}
