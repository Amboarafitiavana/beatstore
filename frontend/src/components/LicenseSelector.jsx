import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LICENSES = [
  { key: "basic", label: "Basic", field: "price_basic" },
  { key: "premium", label: "Premium", field: "price_premium" },
  { key: "exclusive", label: "Exclusive", field: "price_exclusive" },
];

export default function LicenseSelector({ beat }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [selected, setSelected] = useState("basic");

  function handlePurchaseClick() {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location } });
      return;
    }
    // La page de checkout réelle sera construite dans feature/purchase-flow
    navigate(`/checkout/${beat.id}?license=${selected}`);
  }

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4">
      <p className="text-sm text-neutral-400 mb-3">Choisis ta licence</p>

      <div className="space-y-2 mb-4">
        {LICENSES.map((license) => {
          const price = Number(beat[license.field]).toFixed(2);
          const isSelected = selected === license.key;

          return (
            <button
              key={license.key}
              type="button"
              onClick={() => setSelected(license.key)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded border text-left transition-colors duration-300 ${
                isSelected
                  ? "border-blue-500 bg-blue-500/10"
                  : "border-neutral-700 hover:border-neutral-600"
              }`}
            >
              <span className="font-medium">{license.label}</span>
              <span className="text-blue-400">{price} €</span>
            </button>
          );
        })}
      </div>

      <button
        onClick={handlePurchaseClick}
        className="w-full bg-blue-500 hover:bg-blue-600 transition-colors duration-300 rounded px-4 py-2 font-medium"
      >
        Acheter cette licence
      </button>
    </div>
  );
}
