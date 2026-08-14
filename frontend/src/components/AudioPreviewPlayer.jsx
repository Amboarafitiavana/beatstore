import { Link } from "react-router-dom";

export default function AudioPreviewPlayer({ previewFile, isAuthenticated, loginRedirectState }) {
  if (!isAuthenticated) {
    return (
      <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4 text-sm text-neutral-400">
        <Link
          to="/login"
          state={loginRedirectState}
          className="text-blue-400 hover:underline"
        >
          Connecte-toi
        </Link>{" "}
        pour écouter un extrait de ce beat.
      </div>
    );
  }

  if (!previewFile) {
    return (
      <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4 text-sm text-neutral-500">
        Aucun aperçu audio disponible pour ce beat pour le moment.
      </div>
    );
  }

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4">
      <p className="text-sm text-neutral-400 mb-2">Aperçu</p>
      <audio controls className="w-full" src={previewFile.file_path}>
        Ton navigateur ne supporte pas la lecture audio.
      </audio>
    </div>
  );
}
