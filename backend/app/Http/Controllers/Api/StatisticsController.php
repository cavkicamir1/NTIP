<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\StatisticsService;
use OpenApi\Attributes as OA;

class StatisticsController extends Controller
{
    public function __construct(private StatisticsService $statistics) {}

    #[OA\Get(
        path: '/api/admin/statistics',
        summary: 'Statistika prodaje za admin dashboard (admin, manager)',
        security: [['bearerAuth' => []]],
        tags: ['Statistics'],
        responses: [
            new OA\Response(response: 200, description: 'Sažetak, prodaja po mjesecima, top proizvodi, narudžbe po statusu'),
            new OA\Response(response: 401, description: 'Nije prijavljen'),
            new OA\Response(response: 403, description: 'Nemaš dozvolu'),
        ]
    )]
    public function index()
    {
        return response()->json($this->statistics->dashboard());
    }
}