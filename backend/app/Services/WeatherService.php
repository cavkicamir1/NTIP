<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Symfony\Component\HttpKernel\Exception\HttpException;

class WeatherService
{
    public function forecast(float $latitude, float $longitude): array
    {
        $latitude = round($latitude, 2);
        $longitude = round($longitude, 2);

        return Cache::remember("weather:{$latitude}:{$longitude}", now()->addMinutes(30), function () use ($latitude, $longitude) {
            try {
                $response = Http::timeout(10)->get('https://api.open-meteo.com/v1/forecast', [
                    'latitude' => $latitude,
                    'longitude' => $longitude,
                    'current' => 'temperature_2m,precipitation,wind_speed_10m,weather_code',
                    'daily' => 'temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code',
                    'timezone' => 'auto',
                    'forecast_days' => 5,
                ]);
            } catch (ConnectionException $e) {
                throw new HttpException(503, 'Prognoza trenutno nije dostupna.');
            }

            if ($response->failed()) {
                throw new HttpException(503, 'Prognoza trenutno nije dostupna.');
            }

            $data = $response->json();
            $current = $data['current'];
            $daily = $data['daily'];

            $days = [];
            foreach ($daily['time'] as $i => $date) {
                $days[] = [
                    'date' => $date,
                    'temp_max' => $daily['temperature_2m_max'][$i],
                    'temp_min' => $daily['temperature_2m_min'][$i],
                    'precipitation' => $daily['precipitation_sum'][$i],
                    'weather_code' => $daily['weather_code'][$i],
                ];
            }

            return [
                'latitude' => $latitude,
                'longitude' => $longitude,
                'current' => [
                    'temperature' => $current['temperature_2m'],
                    'precipitation' => $current['precipitation'],
                    'wind_speed' => $current['wind_speed_10m'],
                    'weather_code' => $current['weather_code'],
                ],
                'daily' => $days,
                'outdoor_training' => $this->outdoorTraining($current),
            ];
        });
    }

    private function outdoorTraining(array $current): array
    {
        $temp = $current['temperature_2m'];
        $rain = $current['precipitation'];
        $wind = $current['wind_speed_10m'];

        $good = $rain == 0 && $temp >= 5 && $temp <= 30 && $wind < 30;

        return [
            'recommended' => $good,
            'message' => $good
                ? 'Odlični uslovi za trening na otvorenom.'
                : 'Uslovi nisu idealni za vanjski trening, razmisli o treningu u zatvorenom.',
        ];
    }
}