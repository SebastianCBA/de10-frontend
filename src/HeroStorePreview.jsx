import "./assets/HeroStorePreview.css";
import headphones from "./assets/demo/headphones.svg";
import watch from "./assets/demo/watch.svg";
import speaker from "./assets/demo/speaker.svg";
import phone from "./assets/demo/phone.svg";

// Catálogo ilustrativo: datos e imágenes propios, sin conexión a tiendas reales.
const products = [
  { id: 1, name: "Auriculares Bluetooth", price: "$ 29.900", image: headphones },
  { id: 2, name: "Smartwatch Pro", price: "$ 49.900", image: watch },
  { id: 3, name: "Parlante portátil", price: "$ 39.900", image: speaker },
  { id: 4, name: "Smartphone 128 GB", price: "$ 249.900", image: phone },
];

function Feature({ className, icon, title, detail }) {
  return (
    <div className={`de10-preview-feature ${className}`}>
      <span className="de10-preview-feature-icon"><i className={`bi ${icon}`} aria-hidden="true" /></span>
      <span><strong>{title}</strong><small>{detail}</small></span>
    </div>
  );
}

export default function HeroStorePreview() {
  return (
    <div className="de10-hero-preview">
      <div className="de10-preview-halo" aria-hidden="true" />
      <div className="de10-preview-phone">
        <div className="de10-preview-screen">
          <div className="de10-preview-status" aria-hidden="true">
            <span>9:41</span><span className="de10-preview-notch" /><span><i className="bi bi-reception-4 me-1" /><i className="bi bi-battery-full" /></span>
          </div>
          <div className="de10-preview-shopbar">
            <span className="de10-preview-shopicon"><i className="bi bi-lightning-charge-fill" aria-hidden="true" /></span>
            <div><strong>Tienda Demo</strong><small>Electrónica y accesorios</small></div>
            <i className="bi bi-cart3 ms-auto" aria-hidden="true" />
          </div>
          <div className="de10-preview-intro">
            <strong>Tecnología para vos</strong>
            <span>Encontrá tus favoritos</span>
          </div>
          <div className="de10-preview-grid">
            {products.map(product => (
              <div className="de10-preview-product" key={product.id}>
                <img src={product.image} alt="" width="160" height="100" />
                <div><span>{product.name}</span><strong>{product.price}</strong></div>
              </div>
            ))}
          </div>
          <div className="de10-preview-visit">
            <i className="bi bi-whatsapp me-2" aria-hidden="true" />Pedir por WhatsApp
          </div>
          <div className="de10-preview-homebar" aria-hidden="true" />
        </div>
      </div>
      <Feature className="de10-preview-qr" icon="bi-qr-code" title="Tu tienda con QR" detail="Compartila donde quieras" />
      <Feature className="de10-preview-cart" icon="bi-cart-check" title="Carrito de compras" detail="Simple y sin comisiones" />
      <Feature className="de10-preview-wa" icon="bi-whatsapp" title="Pedidos por WhatsApp" detail="Directo a tu negocio" />
      <div className="de10-preview-caption">Demo ilustrativa · Productos y precios ficticios</div>
    </div>
  );
}
