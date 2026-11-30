"use client";

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn-3d btn-3d--ink rounded-md px-4 py-2 text-sm font-medium print:hidden"
    >
      Print or save as PDF
    </button>
  );
}
