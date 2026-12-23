<?php

namespace App\Http\Controllers\Api;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Http\Requests\UpdateOrderStatusRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class OrderController extends Controller
{
    public function __construct(private OrderService $orders) {}

    #[OA\Get(
        path: '/api/orders',
        summary: 'Moje narudžbe (admin i manager vide sve)',
        security: [['bearerAuth' => []]],
        tags: ['Orders'],
        responses: [
            new OA\Response(response: 200, description: 'Paginirana lista narudžbi'),
            new OA\Response(response: 401, description: 'Nije prijavljen'),
        ]
    )]
    public function index(Request $request)
    {
        return OrderResource::collection($this->orders->paginateFor($request->user()));
    }

    #[OA\Get(
        path: '/api/orders/{id}',
        summary: 'Jedna narudžba',
        security: [['bearerAuth' => []]],
        tags: ['Orders'],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Narudžba sa stavkama'),
            new OA\Response(response: 403, description: 'Nemaš pristup ovoj narudžbi'),
            new OA\Response(response: 404, description: 'Narudžba ne postoji'),
        ]
    )]
    public function show(Request $request, Order $order)
    {
        return new OrderResource($this->orders->find($request->user(), $order));
    }

    #[OA\Post(
        path: '/api/orders',
        summary: 'Napravi narudžbu iz korpe',
        security: [['bearerAuth' => []]],
        tags: ['Orders'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['first_name', 'last_name', 'phone', 'shipping_address', 'city', 'postal_code'],
                properties: [
                    new OA\Property(property: 'first_name', type: 'string', maxLength: 100, example: 'Amra'),
                    new OA\Property(property: 'last_name', type: 'string', maxLength: 100, example: 'Hodžić'),
                    new OA\Property(
                        property: 'phone',
                        type: 'string',
                        minLength: 6,
                        maxLength: 30,
                        description: 'Cifre, razmak, +, -, / i zagrade',
                        example: '+387 61 123-456'
                    ),
                    new OA\Property(property: 'shipping_address', type: 'string', maxLength: 255, example: 'Bosanska 12'),
                    new OA\Property(property: 'city', type: 'string', maxLength: 100, example: 'Bihać'),
                    new OA\Property(property: 'postal_code', type: 'string', maxLength: 20, example: '77000'),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: 'Narudžba kreirana, korpa ispražnjena',
                content: new OA\JsonContent(properties: [
                    new OA\Property(property: 'data', type: 'object', properties: [
                        new OA\Property(property: 'id', type: 'integer', example: 15),
                        new OA\Property(property: 'status', type: 'string', example: 'pending'),
                        new OA\Property(property: 'total', type: 'number', example: 219.8),
                        new OA\Property(property: 'shipping_address', type: 'string', example: 'Bosanska 12'),
                        new OA\Property(property: 'shipping', type: 'object', properties: [
                            new OA\Property(property: 'name', type: 'string', nullable: true, example: 'Amra Hodžić'),
                            new OA\Property(property: 'phone', type: 'string', nullable: true, example: '+387 61 123-456'),
                            new OA\Property(property: 'address', type: 'string', example: 'Bosanska 12'),
                            new OA\Property(property: 'city', type: 'string', nullable: true, example: 'Bihać'),
                            new OA\Property(property: 'postal_code', type: 'string', nullable: true, example: '77000'),
                        ]),
                    ]),
                ])
            ),
            new OA\Response(response: 401, description: 'Nije prijavljen'),
            new OA\Response(response: 422, description: 'Neispravni podaci za dostavu, prazna korpa ili nema dovoljno zalihe'),
        ]
    )]
    public function store(StoreOrderRequest $request)
    {
        $order = $this->orders->createFromCart($request->user(), $request->validated());

        return (new OrderResource($order))->response()->setStatusCode(201);
    }

    #[OA\Post(
        path: '/api/orders/{id}/cancel',
        summary: 'Otkaži narudžbu (samo dok je na čekanju)',
        security: [['bearerAuth' => []]],
        tags: ['Orders'],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Narudžba otkazana, zaliha vraćena'),
            new OA\Response(response: 403, description: 'Nemaš pristup ovoj narudžbi'),
            new OA\Response(response: 422, description: 'Narudžba se više ne može otkazati'),
        ]
    )]
    public function cancel(Request $request, Order $order)
    {
        return new OrderResource($this->orders->cancel($request->user(), $order));
    }

    #[OA\Put(
        path: '/api/orders/{id}/status',
        summary: 'Promijeni status narudžbe (admin, manager)',
        security: [['bearerAuth' => []]],
        tags: ['Orders'],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['status'],
                properties: [
                    new OA\Property(property: 'status', type: 'string', enum: ['pending', 'paid', 'shipped', 'delivered', 'cancelled'], example: 'paid'),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Status promijenjen'),
            new OA\Response(response: 403, description: 'Nemaš dozvolu'),
            new OA\Response(response: 404, description: 'Narudžba ne postoji'),
            new OA\Response(response: 422, description: 'Neispravan status ili narudžba je već otkazana'),
        ]
    )]
    public function updateStatus(UpdateOrderStatusRequest $request, Order $order)
    {
        $status = $request->enum('status', OrderStatus::class);

        return new OrderResource($this->orders->updateStatus($order, $status));
    }
}