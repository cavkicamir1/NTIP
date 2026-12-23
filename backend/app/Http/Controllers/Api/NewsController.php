<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreNewsRequest;
use App\Http\Requests\UpdateNewsRequest;
use App\Http\Resources\NewsResource;
use App\Models\News;
use App\Services\NewsService;
use OpenApi\Attributes as OA;

class NewsController extends Controller
{
    public function __construct(private NewsService $news) {}

    #[OA\Get(
        path: '/api/news',
        summary: 'Lista objavljenih vijesti',
        tags: ['News'],
        responses: [new OA\Response(response: 200, description: 'Paginirana lista objavljenih vijesti')]
    )]
    public function index()
    {
        return NewsResource::collection($this->news->paginatePublished());
    }

    #[OA\Get(
        path: '/api/admin/news',
        summary: 'Sve vijesti, i neobjavljene (admin, manager)',
        security: [['bearerAuth' => []]],
        tags: ['News'],
        responses: [
            new OA\Response(response: 200, description: 'Sve vijesti'),
            new OA\Response(response: 401, description: 'Nije prijavljen'),
            new OA\Response(response: 403, description: 'Nemaš dozvolu'),
        ]
    )]
    public function adminIndex()
    {
        return NewsResource::collection($this->news->paginateAll());
    }

    #[OA\Get(
        path: '/api/news/{id}',
        summary: 'Jedna objavljena vijest',
        tags: ['News'],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Vijest'),
            new OA\Response(response: 404, description: 'Vijest ne postoji ili nije objavljena'),
        ]
    )]
    public function show(News $news)
    {
        return new NewsResource($this->news->findPublished($news));
    }

    #[OA\Post(
        path: '/api/news',
        summary: 'Kreiranje vijesti (admin, manager)',
        security: [['bearerAuth' => []]],
        tags: ['News'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['title', 'content'],
                properties: [
                    new OA\Property(property: 'title', type: 'string', example: 'Nova kolekcija tenisica'),
                    new OA\Property(property: 'content', type: 'string', example: 'U ponudi su nove tenisice za trčanje.'),
                    new OA\Property(property: 'published_at', type: 'string', example: '2026-12-13 10:00:00'),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Vijest kreirana'),
            new OA\Response(response: 403, description: 'Nemaš dozvolu'),
            new OA\Response(response: 422, description: 'Greška u validaciji'),
        ]
    )]
    public function store(StoreNewsRequest $request)
    {
        $news = $this->news->create($request->validated(), $request->user());

        return (new NewsResource($news))->response()->setStatusCode(201);
    }

    #[OA\Put(
        path: '/api/news/{id}',
        summary: 'Izmjena vijesti (admin, manager)',
        security: [['bearerAuth' => []]],
        tags: ['News'],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        requestBody: new OA\RequestBody(
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: 'title', type: 'string'),
                    new OA\Property(property: 'content', type: 'string'),
                    new OA\Property(property: 'published_at', type: 'string', example: '2026-12-13 10:00:00'),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Vijest izmijenjena'),
            new OA\Response(response: 404, description: 'Nije pronađena'),
            new OA\Response(response: 422, description: 'Greška u validaciji'),
        ]
    )]
    public function update(UpdateNewsRequest $request, News $news)
    {
        return new NewsResource($this->news->update($news, $request->validated()));
    }

    #[OA\Delete(
        path: '/api/news/{id}',
        summary: 'Brisanje vijesti (admin, manager)',
        security: [['bearerAuth' => []]],
        tags: ['News'],
        parameters: [new OA\Parameter(name: 'id', in: 'path', required: true, schema: new OA\Schema(type: 'integer'))],
        responses: [
            new OA\Response(response: 200, description: 'Vijest obrisana'),
            new OA\Response(response: 404, description: 'Nije pronađena'),
        ]
    )]
    public function destroy(News $news)
    {
        $this->news->delete($news);

        return response()->json(['message' => 'Vijest obrisana.']);
    }
}