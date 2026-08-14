import api from "./axios";

/**
 * Récupère les fichiers audio associés à un beat.
 * Le backend filtre déjà selon les droits (preview toujours visible,
 * full uniquement si licence achetée) — voir core/views.py::AudioFileViewSet.
 */
export async function getBeatAudioFiles(beatId) {
  const { data } = await api.get("audiofiles/", { params: { beat: beatId } });
  return data;
}

export function findPreviewFile(audioFiles) {
  return audioFiles.find((f) => f.file_type === "preview") || null;
}

export function findFullFile(audioFiles) {
  return audioFiles.find((f) => f.file_type === "full") || null;
}
