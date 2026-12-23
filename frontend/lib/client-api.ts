// Pozivi iz client komponenti idu na Next proxy (/api/...), koji dodaje token iz cookieja.

export type ApiResult<T> = { ok: true; data: T } | { ok: false; message: string };

type ApiError = {
  message?: string;
  errors?: Record<string, string[]>;
};

function errorMessage(status: number, body: ApiError) {
  if (status === 429) return "Previše zahtjeva. Sačekaj malo pa pokušaj ponovo.";
  if (status === 401) return "Sesija je istekla. Prijavi se ponovo.";
  if (status >= 500) return "Greška na serveru. Pokušaj ponovo.";

  // Laravel 422: prva poruka iz `errors`, npr. "Na stanju je samo 17 kom."
  const firstError = body.errors ? Object.values(body.errors)[0]?.[0] : undefined;
  return firstError ?? body.message ?? "Došlo je do greške. Pokušaj ponovo.";
}

export async function sendRequest<T>(path: string, method: string, body?: unknown): Promise<ApiResult<T>> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    return { ok: false, message: "Server nije dostupan. Pokušaj ponovo." };
  }

  return parseResponse<T>(res);
}

/**
 * Multipart upload (npr. slika proizvoda). Content-Type ne postavljamo ručno:
 * browser ga sam postavi zajedno s `boundary`, a proxy ga prosljeđuje Laravelu.
 */
export async function sendFormData<T>(path: string, formData: FormData): Promise<ApiResult<T>> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: formData,
    });
  } catch {
    return { ok: false, message: "Server nije dostupan. Pokušaj ponovo." };
  }

  if (res.status === 413) {
    return { ok: false, message: "Slika je prevelika." };
  }
  return parseResponse<T>(res);
}

async function parseResponse<T>(res: Response): Promise<ApiResult<T>> {
  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    return { ok: false, message: errorMessage(res.status, json) };
  }
  return { ok: true, data: json.data as T };
}
