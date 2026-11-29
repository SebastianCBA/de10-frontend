import React from "react";

export default function ProductSortSelect({ value, onChange }) {
  return (
    <div className="d-flex justify-content-end mb-3">
      <div className="position-relative mw-100">
        <i className="bi bi-arrow-down-up position-absolute top-50 start-0 translate-middle-y ms-3 pe-none" aria-hidden="true" />
        <select className="form-select w-auto mw-100" style={{ paddingLeft: "2.5rem" }} aria-label="Ordenar por"
        value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Ordenar por</option>
        <option value="newest">Más recientes</option>
        <option value="oldest">Más antiguos</option>
        <option value="price_asc">Menor precio</option>
        <option value="price_desc">Mayor precio</option>
        </select>
      </div>
    </div>
  );
}
