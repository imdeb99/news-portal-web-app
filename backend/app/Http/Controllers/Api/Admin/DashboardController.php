<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Article;
use App\Models\Comment;
use App\Models\Category;

class DashboardController extends Controller
{
    public function stats()
    {
        return response()->json([
            'success' => true,
            'data' => [
                'users_count' => User::count(),
                'articles_count' => Article::count(),
                'published_articles_count' => Article::where('status', 'published')->count(),
                'pending_articles_count' => Article::where('status', 'pending')->count(),
                'comments_count' => Comment::count(),
                'categories_count' => Category::count(),
                'total_views' => Article::sum('view_count'),
                'popular_articles' => Article::orderByDesc('view_count')->take(5)->get(['id', 'title', 'view_count']),
                'active_authors' => User::withCount('articles')->orderByDesc('articles_count')->take(5)->get(['id', 'name', 'articles_count']),
            ]
        ]);
    }
}
