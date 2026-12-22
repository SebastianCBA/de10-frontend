// src/Landing.jsx

import { useEffect, useState, useRef, lazy, Suspense } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import config from "./config";

// CSS del template (orden original)
import "./landingAssets/vendors/bootstrap/bootstrap.min.css";
import "./landingAssets/vendors/bootstrap-icons/font/bootstrap-icons.min.css";
import "./landingAssets/vendors/glightbox/glightbox.min.css";
import "./landingAssets/vendors/swiper/swiper-bundle.min.css";
import "./landingAssets/vendors/aos/aos.css";
import "./landingAssets/css/style.css";
//import "./landingAssets/vendors/bootstrap/bootstrap.bundle.min.js";
import { Helmet } from "react-helmet-async";
const LandingBelowFold = lazy(() => import("./LandingBelowFold"));
const HeroStorePreview = lazy(() => import("./HeroStorePreview"));

const NEGOCIOS_DESTACADOS = [
  { nombre: "Dante Quilodrán", url: "https://dantequilodran.de10.app/" },
  { nombre: "Ariela Joyas", url: "https://arielajoyas.de10.app/" },
  { nombre: "Estación Performance", url: "https://estacionperformance.de10.app/" },
];

// Libs JS
//import GLightbox from "glightbox";
//import Swiper from "swiper";
//import { Navigation, Pagination, Autoplay, EffectFade } from "swiper/modules";
//import AOS from "aos";

export default function Landing() {
  const navigate = useNavigate();
  const BRAND_ORANGE = "#ff6f2c";

  // Vidriera rotativa de negocios reales. No se presenta como demostración de Doti.
  const [negocioDestacadoIndex, setNegocioDestacadoIndex] = useState(0);
  const negocioDestacado = NEGOCIOS_DESTACADOS[negocioDestacadoIndex];

  useEffect(() => {
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (reducedMotion?.matches) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState !== "hidden") {
        setNegocioDestacadoIndex((index) => (index + 1) % NEGOCIOS_DESTACADOS.length);
      }
    }, 8000);

    return () => window.clearInterval(timer);
  }, []);

  // 👉 Tiendas reales de ejemplo
  const tiendasEjemplo = ["dantequilodran", "arielajoyas", "carnavefreshgo", "estacionperformance"];

  // ------------------------------
  // Efectos UI originales
  // ------------------------------
  useEffect(() => {
    const offcanvasElement = document.getElementById("fbs__net-navbars");
    const toggleButton = document.querySelector(
      ".fbs__net-navbar-toggler"
    );

    const handleShow = () => {
      document.body.classList.add("offcanvas-active");
      if (toggleButton) toggleButton.classList.add("open");
    };
    const handleHide = () => {
      document.body.classList.remove("offcanvas-active");
      if (toggleButton) toggleButton.classList.remove("open");
    };

    if (offcanvasElement) {
      offcanvasElement.addEventListener("show.bs.offcanvas", handleShow);
      offcanvasElement.addEventListener("hidden.bs.offcanvas", handleHide);
    }
    return () => {
      if (offcanvasElement) {
        offcanvasElement.removeEventListener(
          "show.bs.offcanvas",
          handleShow
        );
        offcanvasElement.removeEventListener(
          "hidden.bs.offcanvas",
          handleHide
        );
      }
    };
  }, []);



  useEffect(() => {
    const navbar = document.querySelector(".fbs__net-navbar");
    const onScroll = () => {
      const y = window.pageYOffset || document.documentElement.scrollTop;
      if (!navbar) return;
      if (y > 0) navbar.classList.add("active");
      else navbar.classList.remove("active");
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = document.querySelectorAll(".section");
    const navLinks = document.querySelectorAll(
      ".fbs__net-navbar .scroll-link"
    );

    const removeActive = () =>
      navLinks.forEach((l) => l.classList.remove("active"));
    const addActive = (id) => {
      const a = document.querySelector(
        `.fbs__net-navbar .scroll-link[href="#${id}"]`
      );
      if (a) a.classList.add("active");
    };
    const current = () => {
      let id = null,
        min = Infinity;
      sections.forEach((s) => {
        const r = s.getBoundingClientRect();
        const d = Math.abs(r.top - window.innerHeight / 4);
        if (d < min && r.top < window.innerHeight) {
          min = d;
          id = s.getAttribute("id");
        }
      });
      return id;
    };
    const update = () => {
      const id = current();
      if (id) {
        removeActive();
        addActive(id);
      }
    };
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);


    useEffect(() => {
    let cancelled = false;

    const initBaseVisuals = async () => {
        const [{ default: AOS }, _bootstrap] = await Promise.all([
        import("aos"),
        import("./landingAssets/vendors/bootstrap/bootstrap.bundle.min.js"),
        ]);

        if (cancelled) return;

        AOS.init({
        duration: 800,
        easing: "slide",
        once: true,
        });
    };

    const timer = setTimeout(() => {
        initBaseVisuals();
    }, 300);

    return () => {
        cancelled = true;
        clearTimeout(timer);
    };
    }, []);
  /* ============================================================
     BLOQUE "EJEMPLO REAL" — tiendas activas
  ============================================================ */
  const ejemploRef = useRef(null);
  const [shouldLoadEjemplo, setShouldLoadEjemplo] = useState(false);
  const [loadingEjemplo, setLoadingEjemplo] = useState(true);

  const [exampleStores, setExampleStores] = useState([]);

  const fetchTiendaData = async (slug, signal) => {
    const { data: tienda } = await axios.get(
      `${config.apiBaseUrl}/tienda/${slug}`,
      { signal, timeout: 10000 }
    );
    if (!tienda || !(Number(tienda.id) > 0) || !tienda.name) return null;

    const logo = typeof tienda.logo === "string" ? tienda.logo.trim() : "";
    return {
      slug,
      shopName: tienda.name,
      phone: tienda.phone || "",
      url: `https://${slug}.de10.app`,
      logo: !logo ? "" : /^(https?:\/\/|\/)/i.test(logo)
        ? logo : `/backend/storage/logos/${logo}`,
    };
  };
  const [geo, setGeo] = useState({
    country_code: "AR",
    pricing: {
      currency: "ARS",
      is_argentina: true,
    },
  });
    useEffect(() => {
    let cancelled = false;
    let timer = null;

    const loadGeo = async () => {
        try {
        const { data } = await axios.get(`${config.apiBaseUrl}/geo`);

        if (!cancelled && data) {
            setGeo({
            country_code: data.country_code || "AR",
            pricing: {
                currency: data?.pricing?.currency || "ARS",
                is_argentina: !!data?.pricing?.is_argentina,
            },
            });
        }
        } catch (error) {
        if (!cancelled) {
            setGeo({
            country_code: "AR",
            pricing: {
                currency: "ARS",
                is_argentina: true,
            },
            });
        }
        }
    };

    const run = () => {
        timer = window.setTimeout(loadGeo, 2500);
    };

    if (document.readyState === "complete") {
        run();
    } else {
        window.addEventListener("load", run, { once: true });
    }

    return () => {
        cancelled = true;
        if (timer) clearTimeout(timer);
        window.removeEventListener("load", run);
    };
    }, []); 

  const formatPlanPrice = () => {
    return geo?.pricing?.is_argentina ? "AR$6.900" : "US$3.99";
  };

    useEffect(() => {
    const timer = setTimeout(() => {
        setShouldLoadEjemplo(true);
    }, 1200);

    return () => clearTimeout(timer);
    }, []); 

useEffect(() => {
  if (!shouldLoadEjemplo) return;
  const controller = new AbortController();

  // Cada tienda se carga y publica de forma independiente.
  let pending = tiendasEjemplo.length;
  tiendasEjemplo.forEach(async (slug) => {
    try {
      const store = await fetchTiendaData(slug, controller.signal);
      if (store && !controller.signal.aborted) {
        setExampleStores(prev => [...prev.filter(item => item.slug !== slug), store]
          .sort((a, b) => tiendasEjemplo.indexOf(a.slug) - tiendasEjemplo.indexOf(b.slug)));
      }
    } catch (error) {
      if (!controller.signal.aborted) console.warn("No se pudo cargar tienda de ejemplo:", slug);
    } finally {
      pending -= 1;
      if (!pending && !controller.signal.aborted) setLoadingEjemplo(false);
    }
  });

  return () => controller.abort();
}, [shouldLoadEjemplo]);

useEffect(() => {
  const loadAnalytics = () => {
    if (window.__gtmLoaded) return;
    window.__gtmLoaded = true;

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=G-YNMN1XTRQX";
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", "G-YNMN1XTRQX");
  };

  const run = () => {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(loadAnalytics, { timeout: 3000 });
    } else {
      setTimeout(loadAnalytics, 2500);
    }
  };

  if (document.readyState === "complete") {
    run();
  } else {
    window.addEventListener("load", run, { once: true });
  }

  return () => {
    window.removeEventListener("load", run);
  };
}, []);

  return (
    <>
      <Helmet>
        {/* Estilos específicos para el bloque “Ejemplo real” */}
        <style>{`
          .example-real h2 .brand { color: ${BRAND_ORANGE}; }
          .example-card {
            border: 1px solid rgba(0,0,0,.06);
            background: #fff;
            border-radius: 20px;
            box-shadow: 0 8px 26px rgba(0,0,0,.06);
          }
          .shop-logo {
            width: 56px; height: 56px;
            border-radius: 12px;
            object-fit: contain;
            background: transparent;
            border: 1px solid rgba(0,0,0,.06);
          }
          .example-strip {
            display: grid;
            grid-auto-flow: column;
            grid-auto-columns: minmax(180px, 1fr);
            gap: 16px;
            overflow-x: auto;
            padding: 2px 4px 10px;
            scroll-snap-type: x proximity;
          }
          .example-item {
            scroll-snap-align: start;
            border: 1px solid rgba(0,0,0,.06);
            border-radius: 16px;
            padding: 12px;
            background: #fff;
            height: 100%;
            display: flex; flex-direction: column; align-items: center;
          }
          .example-imgbox {
            width: 100%;
            aspect-ratio: 1/1;
            border-radius: 12px;
            overflow: hidden;
            background: transparent;
            border: 1px solid rgba(0,0,0,.06);
            display: grid; place-items: center;
            padding: .25rem;
          }
          .example-imgbox img {
            width: 100%; height: 100%;
            object-fit: contain;
            display: block; background: transparent;
          }
          .example-item-title {
            font-size: 0.98rem;
            line-height: 1.25;
            margin-top: 8px;
            width: 100%;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
            text-overflow: ellipsis;
            min-height: calc(1.25em * 2);
          }
          .example-item-price { font-weight: 700; margin-top: 6px; }
          @media (max-width: 576px) {
            .example-strip { grid-auto-columns: minmax(160px, 75%); }
          }
        #back-to-top {
        position: fixed;
        right: 20px;
        bottom: 20px;
        width: 48px;
        height: 48px;
        background: var(--color-naranja);
        color: #fff;
        border: none;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 26px;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transform: translateY(10px);
        transition: all 0.3s ease;
        z-index: 9999;
        box-shadow: 0 8px 20px rgba(0,0,0,0.15);
        }

        #back-to-top.show {
        opacity: 1;
        visibility: visible;
        transform: translateY(0);
        }

        #back-to-top:hover {
        transform: translateY(-3px);
        box-shadow: 0 12px 24px rgba(0,0,0,0.2);
        }            
        `}</style>

      <title>Tu negocio online con Doti, asistente de IA | de10.app</title>
      <meta
        name="description"
        content="Creá tu catálogo gratis hasta 10 productos, recibí pedidos por WhatsApp y sumá a Doti, tu asistente de inteligencia artificial para ayudar a tus clientes."
      />
        <meta
          name="keywords"
          content="tienda online, catálogo, WhatsApp, carrito de compras, comercio local, servicios, de10"
        />
        <meta name="author" content="de10 👌" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://de10.app/" />

        <meta
          property="og:title"
          content="Tu negocio online con un asistente de inteligencia artificial | de10.app"
        />
        <meta
          property="og:description"
          content="Doti ayuda a tus clientes a encontrar productos y vos recibís pedidos por WhatsApp. Empezá con hasta 10 productos gratis."
        />
        <meta property="og:url" content="https://de10.app/" />
        <meta property="og:type" content="website" />
        <meta
          property="og:image"
          content="https://de10.app/images/og-image.jpg"
        />

        <meta name="twitter:card" content="summary_large_image" />
        <meta
          name="twitter:title"
          content="de10.app - Tu tienda online lista en minutos"
        />
        <meta
          name="twitter:description"
          content="Catálogo para comercios y servicios. Sin comisiones."
        />
        <meta
          name="twitter:image"
          content="https://de10.app/images/og-image.jpg"
        />
      </Helmet>

      <div className="site-wrap">
        {/* HEADER */}
        <header className="fbs__net-navbar navbar navbar-expand-lg dark">
          <div className="container d-flex align-items-center justify-content-between">
            <a className="navbar-brand w-auto" href="/landing">
              <img
                className="logo dark img-fluid"
                src="/images/logo_mobile.png"
                alt="de10.app"
                width="140"
                height="40"
                loading="eager"
                fetchPriority="high"                
                style={{ width: "auto", height: "40px" }}
              />
            </a>

            <div
              className="offcanvas offcanvas-start w-75"
              id="fbs__net-navbars"
              tabIndex="-1"
              aria-labelledby="fbs__net-navbarsLabel"
            >
              <div className="offcanvas-header">
                <a
                  className="logo-link"
                  id="fbs__net-navbarsLabel"
                  href="/landing"
                >
              <img
                className="logo dark img-fluid"
                src="/images/logo_mobile.png"
                alt="de10.app"
                width="140"
                height="40"
                loading="lazy"
                style={{ width: "auto", height: "40px" }}
              />
                </a>
                <button
                  className="btn-close btn-close-black"
                  type="button"
                  data-bs-dismiss="offcanvas"
                  aria-label="Cerrar"
                ></button>
              </div>

              <div className="offcanvas-body align-items-lg-center">
                <ul className="navbar-nav nav me-auto ps-lg-5 mb-2 mb-lg-0">
                  <li className="nav-item">
                    <a
                      className="nav-link scroll-link active"
                      href="#home"
                    >
                      Inicio
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link scroll-link" href="#para-quien">
                      Para quién es
                    </a>
                  </li>
                    <li className="nav-item">
                      <a
                        className="nav-link scroll-link"
                        href="#ejemplo-real"
                      >
                        Ejemplo real
                      </a>
                    </li>
                  <li className="nav-item">
                    <a className="nav-link scroll-link" href="#nosotros">
                      Nosotros
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link scroll-link" href="#precios">
                      Precios
                    </a>
                  </li>
                  <li className="nav-item">
                    <a
                      className="nav-link scroll-link"
                      href="#como-funciona"
                    >
                      Cómo Funciona
                    </a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link scroll-link" href="#contacto">
                      Contacto
                    </a>
                  </li>

                  {/* Solo en mobile: Ingresar al final */}
                  <li className="nav-item d-lg-none mt-3">
                    <Link
                      to="/login"
                      className="btn btn-primary w-100"
                    >
                      Ingresar
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="ms-auto w-auto">
              <div className="header-social d-flex align-items-center gap-1">
                <button
                  className="btn btn-primary btn-lg me-2"
                  onClick={() => navigate("/login")}
                >
                  Ingresar
                </button>
              </div>

              <button
                className="fbs__net-navbar-toggler justify-content-center align-items-center ms-auto"
                data-bs-toggle="offcanvas"
                data-bs-target="#fbs__net-navbars"
                aria-controls="fbs__net-navbars"
                aria-label="Toggle navigation"
                aria-expanded="false"
              >
                <svg
                  className="fbs__net-icon-menu"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="21" x2="3" y1="6" y2="6"></line>
                  <line x1="15" x2="3" y1="12" y2="12"></line>
                  <line x1="17" x2="3" y1="18" y2="18"></line>
                </svg>
                <svg
                  className="fbs__net-icon-close"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6 6 18"></path>
                  <path d="m6 6 12 12"></path>
                </svg>
              </button>
            </div>
          </div>
        </header>

        <main>
          {/* Doti es el diferencial principal. La demo abre una tienda real:
              no simulamos respuestas de IA dentro de la landing. */}
          <section className="hero__v6 section" id="home">
            <div className="container">
              <div className="row align-items-center g-5">
                <div className="col-lg-6" data-aos="fade-up">
                  <span className="hero-subtitle text-uppercase d-inline-block mb-3">
                    TU NEGOCIO ONLINE CON INTELIGENCIA ARTIFICIAL
                  </span>
                  <div className="d-flex align-items-center gap-2 flex-wrap mb-3">
                    <span className="badge rounded-pill text-bg-success">Hasta 10 productos gratis</span>
                    <span className="small text-muted">Catálogo y pedidos por WhatsApp</span>
                  </div>
                  <h1 className="hero-title fw-bold mb-3" style={{ maxWidth: "none" }}>
                    Un asistente que ayuda a <span className="text-primary">vender en tu negocio</span>
                  </h1>
                  <p className="hero-description text-muted mb-4">
                    Conocé a <strong>Doti</strong>: conversa con tus clientes, los ayuda a encontrar
                    productos y les muestra opciones reales de tu catálogo. Vos recibís sus pedidos
                    por WhatsApp. Todo desde tu propio negocio online.
                  </p>
                  <div className="d-flex flex-wrap gap-3 mb-4">
                    <Link to="/registro" className="btn btn-lg btn-primary px-4 fw-bold">
                      Crear mi negocio gratis
                    </Link>
                    <a
                      href={negocioDestacado.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-lg btn-outline-dark px-4 fw-semibold"
                    >
                      Ver {negocioDestacado.nombre} <i className="bi bi-arrow-up-right ms-1" aria-hidden="true"></i>
                    </a>
                  </div>
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-4" aria-label="Negocios reales destacados">
                    <span className="small text-muted me-1">Negocios reales:</span>
                    {NEGOCIOS_DESTACADOS.map((negocio, index) => (
                      <button
                        type="button"
                        key={negocio.url}
                        onClick={() => setNegocioDestacadoIndex(index)}
                        aria-pressed={negocioDestacadoIndex === index}
                        className={negocioDestacadoIndex === index ? "btn btn-sm btn-dark" : "btn btn-sm btn-outline-secondary"}
                        style={{ borderRadius: 999 }}
                      >
                        {negocio.nombre}
                      </button>
                    ))}
                  </div>
                  <ul className="list-unstyled mb-0">
                    <li className="mb-2"><i className="bi bi-check-circle-fill me-2" style={{ color: BRAND_ORANGE }} aria-hidden="true"></i>Publicá tus productos y variantes.</li>
                    <li className="mb-2"><i className="bi bi-check-circle-fill me-2" style={{ color: BRAND_ORANGE }} aria-hidden="true"></i>Doti ayuda a tus clientes a elegir.</li>
                    <li><i className="bi bi-check-circle-fill me-2" style={{ color: BRAND_ORANGE }} aria-hidden="true"></i>Recibí consultas y pedidos por WhatsApp.</li>
                  </ul>
                </div>
                <div className="col-lg-6" data-aos="fade-in" data-aos-delay="100">
                  <div className="mx-auto" style={{
                    maxWidth: 485,
                    borderRadius: 26,
                    background: "#fff",
                    border: "1px solid #e8eaf0",
                    boxShadow: "0 24px 70px rgba(17,24,39,.13)",
                    overflow: "hidden",
                  }}>
                    <div className="d-flex gap-3 align-items-center px-4 py-3" style={{ borderBottom: "1px solid #eef0f4" }}>
                      <div style={{
                        width: 52, height: 52, borderRadius: 16,
                        display: "grid", placeItems: "center", background: "#fff1e9",
                        fontSize: 27,
                      }} aria-hidden="true">🤖</div>
                      <div className="flex-grow-1">
                        <strong className="d-block" style={{ color: "#172033", fontSize: 18 }}>Doti</strong>
                        <span className="text-muted small">Tu asistente de compras</span>
                      </div>
                      <span className="badge rounded-pill text-bg-success">Demo</span>
                    </div>
                    <div className="p-4" style={{ background: "#f5f7fb" }}>
                      <p className="small text-secondary mb-3">Ejemplo ilustrativo de cómo Doti puede ayudar a un comprador:</p>
                      <div className="d-flex justify-content-end mb-3">
                        <div style={{
                          background: BRAND_ORANGE, color: "#fff", borderRadius: "16px 16px 4px 16px",
                          padding: "11px 16px", maxWidth: "83%",
                        }}>Tenés relojes para hombre?</div>
                      </div>
                      <div className="d-flex justify-content-start mb-3">
                        <div style={{
                          background: "#fff", color: "#263247", border: "1px solid #e4e9f1",
                          borderRadius: "16px 16px 16px 4px", padding: "12px 16px",
                          maxWidth: "91%", boxShadow: "0 6px 20px rgba(0,0,0,.04)",
                        }}>
                          Claro! Puedo mostrarte los relojes disponibles y ayudarte a elegir el que más te guste.
                          <div className="mt-3 px-3 py-2 rounded-3 fw-semibold" style={{
                            background: "#eff6ff", color: "#2454a6", border: "1px solid #cfe0f8",
                          }}>Ver productos de la tienda →</div>
                        </div>
                      </div>
                      <p className="text-muted small mb-0">La conversación es ilustrativa; no es un chat activo.</p>
                    </div>
                    <div className="p-3 text-center">
                      <a href={negocioDestacado.url} target="_blank" rel="noopener noreferrer" className="fw-semibold text-decoration-none" style={{ color: "#ed6728" }}>
                        Visitar {negocioDestacado.nombre} <i className="bi bi-arrow-up-right ms-1" aria-hidden="true"></i>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

            <Suspense fallback={null}>
            <LandingBelowFold
                BRAND_ORANGE={BRAND_ORANGE}
                formatPlanPrice={formatPlanPrice}
                ejemploRef={ejemploRef}
                loadingEjemplo={loadingEjemplo}
                exampleStores={exampleStores}
            />
            </Suspense>
        </main>
      </div>
    </>
  );
}
