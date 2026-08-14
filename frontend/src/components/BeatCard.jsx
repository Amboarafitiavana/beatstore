import { Link } from "react-router-dom";

export default function BeatCard({ beat }) {
  const startingPrice = Number(beat.price_basic).toFixed(2);

  return (
    <Link
      to={`/beats/${beat.id}`}
      className="block bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden hover:border-blue-500 transition-colors duration-300"
    >
      <div className="aspect-square bg-neutral-800">
        {beat.cover_image ? (
          <img
            src={beat.cover_image}
            alt={beat.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-600 text-sm">
            Pas d'image
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-lg truncate">{beat.title}</h3>
        <p className="text-neutral-400 text-sm">
          {beat.genre} · {beat.bpm} BPM · {beat.key}
        </p>
        <p className="mt-2 text-blue-400 font-medium">
          À partir de {startingPrice} €
        </p>
      </div>
    </Link>
  );
}
