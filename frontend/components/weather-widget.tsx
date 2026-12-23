import { apiFetch } from "@/lib/api";
import { formatDay } from "@/lib/format";
import type { Weather } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

async function getWeather(): Promise<Weather | null> {
  try {
    const res = await apiFetch("/weather");
    // Laravel vraća 503 kad vanjski servis za prognozu ne odgovori.
    if (!res.ok) return null;
    return (await res.json()) as Weather;
  } catch {
    return null;
  }
}

// Greška u prognozi se ne baca dalje, pa ostatak početne stranice radi normalno.
export async function WeatherWidget() {
  const weather = await getWeather();

  if (!weather) {
    return (
      <Card>
        <CardContent className="text-sm text-muted-foreground">Prognoza trenutno nije dostupna.</CardContent>
      </Card>
    );
  }

  const { current, daily, outdoor_training } = weather;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Prognoza – Sarajevo</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
          <span className="text-3xl font-semibold">{Math.round(current.temperature)} °C</span>
          <span className="text-sm text-muted-foreground">Vjetar: {current.wind_speed} km/h</span>
        </div>

        <p className={outdoor_training.recommended ? "text-sm text-success" : "text-sm text-warning"}>
          {outdoor_training.message}
        </p>

        <ul className="grid grid-cols-5 gap-2 text-center text-sm">
          {daily.map((day) => (
            <li key={day.date} className="rounded-md border p-2">
              <div className="text-muted-foreground">{formatDay(day.date)}</div>
              <div className="font-medium">
                {Math.round(day.temp_max)}° / {Math.round(day.temp_min)}°
              </div>
              <div className="text-xs text-muted-foreground">{day.precipitation} mm</div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
