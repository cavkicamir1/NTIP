import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

type ApiError = {
  message?: string;
  errors?: Record<string, string[]>;
};

/** Prikazuje greške iz Laravel odgovora (422 po poljima, 429 i ostalo kao opću poruku). */
export function applyServerErrors<T extends FieldValues>(
  status: number,
  data: ApiError,
  setError: UseFormSetError<T>,
  fields: Path<T>[],
) {
  if (status === 429) {
    setError("root", { message: "Previše pokušaja. Sačekaj minutu pa pokušaj ponovo." });
    return;
  }

  if (status === 422 && data.errors) {
    let shownOnField = false;
    for (const [key, messages] of Object.entries(data.errors)) {
      const field = fields.find((f) => f === key);
      if (field) {
        setError(field, { type: "server", message: messages[0] });
        shownOnField = true;
      }
    }
    if (shownOnField) return;
  }

  setError("root", { message: data.message ?? "Došlo je do greške. Pokušaj ponovo." });
}
