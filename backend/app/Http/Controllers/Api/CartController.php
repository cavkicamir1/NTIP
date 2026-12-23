<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AddCartItemRequest;
use App\Http\Requests\UpdateCartItemRequest;
use App\Http\Resources\CartResource;
use App\Services\CartService;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class CartController extends Controller
{
    public function __construct(private CartService $cart) {}

    #[OA\Get(
        path: '/api/cart',
        summary: 'Moja korpa',
        security: [['bearerAuth' => []]],
        tags: ['Cart'],
        responses: [
            new OA\Response(response: 200, description: 'Korpa sa stavkama i ukupnom cijenom'),
            new OA\Response(response: 401, description: 'Nije prijavljen'),
        ]
    )]
    public function show(Request $request)
    {
        return new CartResource($this->cart->get($request->user()));
    }

    #[OA\Post(
        path: '/api/cart/items',
        summary: 'Dodaj proizvod u korpu',
        security: [['bearerAuth' => []]],
        tags: ['Cart'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['product_id', 'quantity'],
                properties: [
                    new OA\Property(property: 'product_id', type: 'integer', example: 1),
                    new OA\Property(property: 'quantity', type: 'integer', example: 2),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Proizvod dodan, vraća korpu'),
            new OA\Response(response: 401, description: 'Nije prijavljen'),
            new OA\Response(response: 422, description: 'Nema dovoljno na stanju ili neispravni podaci'),
        ]
    )]
    public function addItem(AddCartItemRequest $request)
    {
        $cart = $this->cart->addItem(
            $request->user(),
            $request->validated('product_id'),
            $request->validated('quantity')
        );

        return (new CartResource($cart))->response()->setStatusCode(201);
    }

    #[OA\Put(
        path: '/api/cart/items/{productId}',
        summary: 'Promijeni količinu proizvoda u korpi',
        security: [['bearerAuth' => []]],
        tags: ['Cart'],
        parameters: [new OA\Parameter(name: 'productId', in: 'path', required: true, description: 'ID proizvoda', schema: new OA\Schema(type: 'integer'))],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['quantity'],
                properties: [new OA\Property(property: 'quantity', type: 'integer', example: 3)]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Količina izmijenjena, vraća korpu'),
            new OA\Response(response: 404, description: 'Proizvod nije u korpi'),
            new OA\Response(response: 422, description: 'Nema dovoljno na stanju'),
        ]
    )]
    public function updateItem(UpdateCartItemRequest $request, int $productId)
    {
        return new CartResource(
            $this->cart->updateItem($request->user(), $productId, $request->validated('quantity'))
        );
    }

    #[OA\Delete(
        path: '/api/cart/items/{productId}',
        summary: 'Ukloni proizvod iz korpe',
        security: [['bearerAuth' => []]],
        tags: ['Cart'],
        parameters: [new OA\Parameter(name: 'productId', in: 'path', required: true, description: 'ID proizvoda', schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Proizvod uklonjen, vraća korpu'),
            new OA\Response(response: 404, description: 'Proizvod nije u korpi'),
        ]
    )]
    public function removeItem(Request $request, int $productId)
    {
        return new CartResource($this->cart->removeItem($request->user(), $productId));
    }

    #[OA\Delete(
        path: '/api/cart',
        summary: 'Isprazni korpu',
        security: [['bearerAuth' => []]],
        tags: ['Cart'],
        responses: [
            new OA\Response(response: 200, description: 'Korpa ispražnjena'),
            new OA\Response(response: 401, description: 'Nije prijavljen'),
        ]
    )]
    public function clear(Request $request)
    {
        return new CartResource($this->cart->clear($request->user()));
    }
}