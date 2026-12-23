<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\WeatherRequest;
use App\Services\WeatherService;
use OpenApi\Attributes as OA;

class WeatherController extends Controller
{
    public function __construct(private WeatherService $weather) {}

    #[OA\Get(
        path: '/api/weather',
        summary: 'Prognoza za trening na otvorenom (Open-Meteo)',
        tags: ['Weather'],
        parameters: [
            new OA\Parameter(name: 'latitude', in: 'query', required: false, description: 'Zadano: Sarajevo', schema: new OA\Schema(type: 'number', example: 43.8563)),
            new OA\Parameter(name: 'longitude', in: 'query', required: false, description: 'Zadano: Sarajevo', schema: new OA\Schema(type: 'number', example: 18.4131)),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Trenutno vrijeme, prognoza za 5 dana i preporuka za trening'),
            new OA\Response(response: 422, description: 'Neispravne koordinate'),
            new OA\Response(response: 503, description: 'Open-Meteo nije dostupan'),
        ]
    )]
    public function index(WeatherRequest $request)
    {
        return response()->json(
            $this->weather->forecast(
                $request->float('latitude', 43.8563),
                $request->float('longitude', 18.4131)
            )
        );
    }
}