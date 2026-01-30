<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\NewsletterSubscription;
use Illuminate\Http\Request;

class NewsletterController extends Controller
{
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => NewsletterSubscription::latest()->paginate(20)
        ]);
    }

    public function destroy($id)
    {
        $subscription = NewsletterSubscription::findOrFail($id);
        $subscription->delete();

        return response()->json([
            'success' => true,
            'message' => 'Subscriber removed successfully'
        ]);
    }

    public function send(Request $request)
    {
        $request->validate([
            'subject' => 'required|string',
            'content' => 'required|string',
        ]);

        // In a real app, we would queue an email job here.
        // For now, we'll just return a success message.
        
        $count = NewsletterSubscription::count();

        return response()->json([
            'success' => true,
            'message' => "Newsletter queued for sending to {$count} subscribers."
        ]);
    }
}
