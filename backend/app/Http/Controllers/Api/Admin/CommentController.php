<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use App\Models\User;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function index(Request $request)
    {
        $query = Comment::with(['user', 'article']);

        if ($request->has('status') && $request->status === 'pending') {
            $query->where('is_approved', false);
        }

        return response()->json($query->latest()->paginate(20));
    }

    public function approve($id)
    {
        $comment = Comment::findOrFail($id);
        $comment->is_approved = true;
        $comment->save();

        return response()->json([
            'success' => true,
            'message' => 'Comment approved successfully',
            'data' => $comment
        ]);
    }

    public function destroy($id)
    {
        $comment = Comment::findOrFail($id);
        $comment->delete();

        return response()->json([
            'success' => true,
            'message' => 'Comment deleted successfully'
        ]);
    }

    public function blockUser($id)
    {
        $comment = Comment::findOrFail($id);
        $user = $comment->user;
        
        if ($user) {
            $user->is_banned = true;
            $user->save();
        }

        return response()->json([
            'success' => true,
            'message' => 'User blocked successfully'
        ]);
    }
}
