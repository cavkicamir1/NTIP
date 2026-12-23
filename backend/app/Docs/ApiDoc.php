<?php

namespace App\Docs;

use OpenApi\Attributes as OA;

#[OA\Info(title: 'Sportska oprema API', version: '1.0.0')]
#[OA\Server(url: 'http://localhost:8000', description: 'Lokalni server')]
#[OA\SecurityScheme(
    securityScheme: 'bearerAuth',
    type: 'http',
    scheme: 'bearer'
)]
class ApiDoc
{
}