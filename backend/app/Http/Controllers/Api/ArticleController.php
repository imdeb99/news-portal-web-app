<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Http\Requests\StoreArticleRequest;
use App\Http\Requests\UpdateArticleRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ArticleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Article::with(['category', 'tags', 'user']);

        // Filter by status (default to published for public)
        if ($request->user('sanctum') && in_array($request->user('sanctum')->role, ['editor', 'admin'])) {
             if ($request->has('status')) {
                 $query->where('status', $request->status);
             }
        } else {
            $query->where('status', 'published');
        }

        // Filter by category
        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        // Filter by author (user_id)
        if ($request->has('author_id')) {
            $query->where('user_id', $request->author_id);
        }

        // Filter by tag
        if ($request->has('tag_slug')) {
            $query->whereHas('tags', function ($q) use ($request) {
                $q->where('slug', $request->tag_slug);
            });
        }

        // Search
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('content', 'like', "%{$search}%");
            });
        }

        return response()->json($query->paginate(10));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreArticleRequest $request)
    {
        $data = $request->validated();
        $data['user_id'] = $request->user()->id;

        // Auto generate slug if not present
        if (!isset($data['slug'])) {
            $data['slug'] = Str::slug($data['title']) . '-' . time();
        }

        if ($request->hasFile('featured_image')) {
            $path = $request->file('featured_image')->store('articles', 'public');
            $data['featured_image'] = $path;
        }

        $article = Article::create($data);

        if ($request->has('tags')) {
            $article->tags()->sync($request->tags);
        }

        return response()->json([
            'success' => true,
            'message' => 'Article created successfully',
            'data' => $article->load(['category', 'tags'])
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $article = Article::with(['category', 'tags', 'user'])->findOrFail($id);
        
        // Check visibility
        if ($article->status !== 'published') {
            $user = request()->user('sanctum');
             if (!$user || !in_array($user->role, ['editor', 'admin'])) {
                 return response()->json(['message' => 'Unauthorized'], 403);
             }
        }

        // Increment views
        $article->increment('view_count');

        return response()->json(['success' => true, 'data' => $article]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateArticleRequest $request, string $id)
    {
        $article = Article::findOrFail($id);

        // Check ownership or role
        if ($request->user()->id !== $article->user_id && !in_array($request->user()->role, ['editor', 'admin'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $data = $request->validated();

        if ($request->hasFile('featured_image')) {
            // Delete old image if exists
            if ($article->featured_image) {
                Storage::disk('public')->delete($article->featured_image);
            }
            $path = $request->file('featured_image')->store('articles', 'public');
            $data['featured_image'] = $path;
        }

        $article->update($data);

        if ($request->has('tags')) {
            $article->tags()->sync($request->tags);
        }

        return response()->json([
            'success' => true,
            'message' => 'Article updated successfully',
            'data' => $article->load(['category', 'tags'])
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, string $id)
    {
        $article = Article::findOrFail($id);

        // Check ownership or role
        if ($request->user()->id !== $article->user_id && !in_array($request->user()->role, ['editor', 'admin'])) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if ($article->featured_image) {
            Storage::disk('public')->delete($article->featured_image);
        }

        $article->tags()->detach();
        $article->delete();

        return response()->json([
            'success' => true,
            'message' => 'Article deleted successfully'
        ]);
    }
}
