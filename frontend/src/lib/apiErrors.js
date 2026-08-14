/**
 * Transforme une erreur Axios (réponse DRF) en message lisible.
 * DRF renvoie soit {"detail": "..."} soit {"field": ["msg1", "msg2"]}.
 */
export function formatApiError(error) {
  const data = error?.response?.data;

  if (!data) return "Une erreur réseau est survenue. Réessaie plus tard.";
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;

  return Object.entries(data)
    .map(([field, messages]) => {
      const text = Array.isArray(messages) ? messages.join(" ") : messages;
      return field === "non_field_errors" ? text : `${field} : ${text}`;
    })
    .join("\n");
}
