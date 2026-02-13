import React from "react";

export default function Card({ children }) {
  return (
    <div className="card" role="region" aria-live="polite">
      {children}
    </div>
  );
}
