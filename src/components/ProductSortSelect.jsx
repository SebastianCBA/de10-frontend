import React from "react";

export default function ProductSortSelect({ value, onChange }) {
  return (
    <div className="d-flex justify-content-end mb-3">
      <select className="form-select w-auto mw-100" aria-label="Ordenar por"
        value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Ordenar por</option>
        <option value="newest">Más recientes</option>
        <option value="oldest">Más antiguos</option>
        <option value="price_asc">Menor precio</option>
        <option value="price_desc">Mayor precio</option>
      </select>
    </div>
  );
}
