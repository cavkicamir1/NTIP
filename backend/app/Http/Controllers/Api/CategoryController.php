<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCategoryRequest;
use App\Http\Requests\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Services\CategoryService;
use OpenApi\Attributes as OA;

class CategoryController extends Controller
{
    public function __construct(private CategoryService $categories) {}

    #[OA\Get(
        path: '/api/categories',
        summary: 'Lista kategorija',
        tags: ['Categories'],
        responses: [new OA\Response(response: 200, description: 'Sve kategorije s brojem proizvoda')]
    )]
    public function index()
    {
        return CategoryResource::collection($this->categories->all());
    }

    #[OA\Get(
        path: '/api/categories/{id}',
        summary: 'Jedna kategorija',
        tags: ['Categories'],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Kategorija'),
            new OA\Response(response: 404, description: 'Nije pronađena'),
        ]
    )]
    public function show(Category $category)
    {
        return new CategoryResource($category);
    }

    #[OA\Post(
        path: '/api/categories',
        summary: 'Kreiranje kategorije (admin, manager)',
        security: [['bearerAuth' => []]],
        tags: ['Categories'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['name'],
                properties: [new OA\Property(property: 'name', type: 'string', example: 'Biciklizam')]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Kategorija kreirana'),
            new OA\Response(response: 401, description: 'Nije prijavljen'),
            new OA\Response(response: 403, description: 'Nemaš dozvolu'),
            new OA\Response(response: 422, description: 'Greška u validaciji'),
        ]
    )]
    public function store(StoreCategoryRequest $request)
    {
        $category = $this->categories->create($request->validated());

        return (new CategoryResource($category))->response()->setStatusCode(201);
    }

    #[OA\Put(
        path: '/api/categories/{id}',
        summary: 'Izmjena kategorije (admin, manager)',
        security: [['bearerAuth' => []]],
        tags: ['Categories'],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        requestBody: new OA\RequestBody(
            content: new OA\JsonContent(
                properties: [new OA\Property(property: 'name', type: 'string', example: 'Biciklizam i trkanje')]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Kategorija izmijenjena'),
            new OA\Response(response: 404, description: 'Nije pronađena'),
            new OA\Response(response: 422, description: 'Greška u validaciji'),
        ]
    )]
    public function update(UpdateCategoryRequest $request, Category $category)
    {
        return new CategoryResource($this->categories->update($category, $request->validated()));
    }

    #[OA\Delete(
        path: '/api/categories/{id}',
        summary: 'Brisanje kategorije (admin, manager)',
        security: [['bearerAuth' => []]],
        tags: ['Categories'],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Kategorija obrisana'),
            new OA\Response(response: 404, description: 'Nije pronađena'),
            new OA\Response(response: 422, description: 'Kategorija ima proizvode'),
        ]
    )]
    public function destroy(Category $category)
    {
        $this->categories->delete($category);

        return response()->json(['message' => 'Kategorija obrisana.']);
    }
}