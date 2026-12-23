<?php

namespace App\Services;

use App\Models\News;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class NewsService
{
    public function paginatePublished(int $perPage = 10): LengthAwarePaginator
    {
        return News::with('author:id,name')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->latest('published_at')
            ->paginate($perPage);
    }

    public function paginateAll(int $perPage = 10): LengthAwarePaginator
    {
        return News::with('author:id,name')->latest()->paginate($perPage);
    }

    public function findPublished(News $news): News
    {
        if (! $news->published_at || $news->published_at->isFuture()) {
            throw new NotFoundHttpException('Vijest ne postoji.');
        }

        return $news->load('author:id,name');
    }

    public function create(array $data, User $author): News
    {
        $data['author_id'] = $author->id;

        return News::create($data)->load('author:id,name');
    }

    public function update(News $news, array $data): News
    {
        $news->update($data);

        return $news->load('author:id,name');
    }

    public function delete(News $news): void
    {
        $news->delete();
    }
}