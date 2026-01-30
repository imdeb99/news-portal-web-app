<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Like;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LikeController extends Controller
{
    public function toggle(Request $request)
    {
        $request->validate([
            'article_id' => 'required|exists:articles,id',
        ]);

        $existingLike = Like::where('article_id', $request->article_id)
            ->where('user_id', Auth::id())
            ->first();

        if ($existingLike) {
            $existingLike->delete();
            return response()->json(['success' => true, 'liked' => false, 'message' => 'Unliked']);
        } else {
            Like::create([
                'article_id' => $request->article_id,
                'user_id' => Auth::id(),
            ]);
            return response()->json(['success' => true, 'liked' => true, 'message' => 'Liked']);
        }
    }

    public function check(Request $request)
    {
        $request->validate([
            'article_id' => 'required|exists:articles,id',
        ]);

        $isLiked = false;
        if (Auth::check()) {
            $isLiked = Like::where('article_id', $request->article_id)
                ->where('user_id', Auth::id())
                ->exists();
        }

        $count = Like::where('article_id', $request->article_id)->count();

        return response()->json([
            'success' => true,
            'liked' => $isLiked,
            'count' => $count
        ]);
    }
}
