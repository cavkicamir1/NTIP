<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Http\Requests\UploadProductImageRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Services\ProductService;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class ProductController extends Controller
{
    public function __construct(private ProductService $products) {}

    #[OA\Get(
        path: '/api/products',
        summary: 'Lista proizvoda',
        tags: ['Products'],
        parameters: [
            new OA\Parameter(name: 'category_id', in: 'query', required: false, schema: new OA\Schema(type: 'integer')),
            new OA\Parameter(name: 'search', in: 'query', required: false, schema: new OA\Schema(type: 'string')),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Paginirana lista proizvoda'),
        ]
    )]
    public function index(Request $request)
    {
        return ProductResource::collection(
            $this->products->paginate($request->only(['category_id', 'search']))
        );
    }

    #[OA\Get(
        path: '/api/products/{id}',
        summary: 'Jedan proizvod',
        tags: ['Products'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Proizvod'),
            new OA\Response(response: 404, description: 'Nije pronađen'),
        ]
    )]
    public function show(Product $product)
    {
        return new ProductResource($product->load('category'));
    }

    #[OA\Post(
        path: '/api/products',
        summary: 'Kreiranje proizvoda (admin, manager)',
        security: [['bearerAuth' => []]],
        tags: ['Products'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['category_id', 'name', 'price', 'stock'],
                properties: [
                    new OA\Property(property: 'category_id', type: 'integer', example: 1),
                    new OA\Property(property: 'name', type: 'string', example: 'Nike Pegasus'),
                    new OA\Property(property: 'description', type: 'string', example: 'Tenisice za trčanje'),
                    new OA\Property(property: 'brand', type: 'string', example: 'Nike'),
                    new OA\Property(property: 'price', type: 'number', example: 109.9),
                    new OA\Property(property: 'stock', type: 'integer', example: 20),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Proizvod kreiran'),
            new OA\Response(response: 401, description: 'Nije prijavljen'),
            new OA\Response(response: 403, description: 'Nemaš dozvolu'),
            new OA\Response(response: 422, description: 'Greška u validaciji'),
        ]
    )]
    public function store(StoreProductRequest $request)
    {
        $product = $this->products->create($request->validated());

        return (new ProductResource($product))->response()->setStatusCode(201);
    }

    #[OA\Put(
        path: '/api/products/{id}',
        summary: 'Izmjena proizvoda (admin, manager)',
        security: [['bearerAuth' => []]],
        tags: ['Products'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer')),
        ],
        requestBody: new OA\RequestBody(
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: 'category_id', type: 'integer', example: 1),
                    new OA\Property(property: 'name', type: 'string', example: 'Nike Pegasus 41'),
                    new OA\Property(property: 'description', type: 'string'),
                    new OA\Property(property: 'brand', type: 'string', example: 'Nike'),
                    new OA\Property(property: 'price', type: 'number', example: 119.9),
                    new OA\Property(property: 'stock', type: 'integer', example: 15),
                    new OA\Property(property: 'is_active', type: 'boolean', example: true),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Proizvod izmijenjen'),
            new OA\Response(response: 401, description: 'Nije prijavljen'),
            new OA\Response(response: 403, description: 'Nemaš dozvolu'),
            new OA\Response(response: 404, description: 'Nije pronađen'),
            new OA\Response(response: 422, description: 'Greška u validaciji'),
        ]
    )]
    public function update(UpdateProductRequest $request, Product $product)
    {
        return new ProductResource(
            $this->products->update($product, $request->validated())
        );
    }

    #[OA\Post(
        path: '/api/products/{id}/image',
        summary: 'Upload slike proizvoda (admin, manager)',
        description: 'Zamjenjuje postojeću sliku; stara uploadovana slika se briše.',
        security: [['bearerAuth' => []]],
        tags: ['Products'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer')),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\MediaType(
                mediaType: 'multipart/form-data',
                schema: new OA\Schema(
                    required: ['image'],
                    properties: [
                        new OA\Property(
                            property: 'image',
                            description: 'JPG, PNG ili WEBP, najviše 2 MB',
                            type: 'string',
                            format: 'binary'
                        ),
                    ]
                )
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Slika spremljena, vraća proizvod s image_url'),
            new OA\Response(response: 401, description: 'Nije prijavljen'),
            new OA\Response(response: 403, description: 'Nemaš dozvolu'),
            new OA\Response(response: 404, description: 'Nije pronađen'),
            new OA\Response(response: 422, description: 'Greška u validaciji'),
        ]
    )]
    public function uploadImage(UploadProductImageRequest $request, Product $product)
    {
        return new ProductResource(
            $this->products->updateImage($product, $request->file('image'))
        );
    }

    #[OA\Delete(
        path: '/api/products/{id}',
        summary: 'Brisanje proizvoda (admin, manager)',
        security: [['bearerAuth' => []]],
        tags: ['Products'],
        parameters: [
            new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer')),
        ],
        responses: [
            new OA\Response(response: 200, description: 'Proizvod obrisan'),
            new OA\Response(response: 401, description: 'Nije prijavljen'),
            new OA\Response(response: 403, description: 'Nemaš dozvolu'),
            new OA\Response(response: 404, description: 'Nije pronađen ili je već obrisan'),
        ]
    )]
    public function destroy(Product $product)
    {
        $this->products->delete($product);

        return response()->json(['message' => 'Proizvod obrisan.']);
    }
}