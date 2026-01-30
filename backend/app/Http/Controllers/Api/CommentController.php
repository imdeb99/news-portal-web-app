<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CommentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // Get comments for a specific article
        if ($request->has('article_id')) {
            $comments = Comment::with(['user', 'replies.user'])
                ->where('article_id', $request->article_id)
                ->whereNull('parent_id')
                ->latest()
                ->get();
            return response()->json(['success' => true, 'data' => $comments]);
        }
        
        return response()->json(['success' => false, 'message' => 'Article ID is required']);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'article_id' => 'required|exists:articles,id',
            'content' => 'required|string|max:1000',
            'parent_id' => 'nullable|exists:comments,id',
        ]);

        $comment = Comment::create([
            'article_id' => $request->article_id,
            'user_id' => Auth::id(),
            'parent_id' => $request->parent_id,
            'content' => $request->content,
            'is_approved' => true, // Auto-approve for now
        ]);

        return response()->json([
            'success' => true, 
            'message' => 'Comment added successfully', 
            'data' => $comment->load('user')
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $comment = Comment::where('id', $id)->where('user_id', Auth::id())->first();

        if (!$comment) {
            return response()->json(['success' => false, 'message' => 'Comment not found or unauthorized'], 404);
        }

        $comment->delete();

        return response()->json(['success' => true, 'message' => 'Comment deleted']);
    }
}
