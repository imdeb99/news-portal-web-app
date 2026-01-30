<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ArticleController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\LikeController;
use App\Http\Controllers\Api\NewsletterController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\TagController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\TranslationController;

// Authentication Routes
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/profile', [AuthController::class, 'updateProfile']);
    });
});

// Admin Routes
Route::middleware(['auth:sanctum'])->prefix('admin')->group(function () {
    Route::get('/stats', [DashboardController::class, 'stats']);
    
    // User Management
    Route::get('/users', [AdminUserController::class, 'index']);
    Route::put('/users/{id}', [AdminUserController::class, 'update']);
    Route::delete('/users/{id}', [AdminUserController::class, 'destroy']);

    // Category Management
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{id}', [CategoryController::class, 'update']);
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

    // Tag Management
    Route::post('/tags', [TagController::class, 'store']);
    Route::put('/tags/{id}', [TagController::class, 'update']);
    Route::delete('/tags/{id}', [TagController::class, 'destroy']);
    
    // Comment Moderation (Admin view)
    Route::get('/comments', [App\Http\Controllers\Api\Admin\CommentController::class, 'index']);
    Route::put('/comments/{id}/approve', [App\Http\Controllers\Api\Admin\CommentController::class, 'approve']);
    Route::delete('/comments/{id}', [App\Http\Controllers\Api\Admin\CommentController::class, 'destroy']);
    Route::put('/comments/{id}/block-user', [App\Http\Controllers\Api\Admin\CommentController::class, 'blockUser']);

    // Newsletter Management
    Route::get('/newsletter', [App\Http\Controllers\Api\Admin\NewsletterController::class, 'index']);
    Route::delete('/newsletter/{id}', [App\Http\Controllers\Api\Admin\NewsletterController::class, 'destroy']);
    Route::post('/newsletter/send', [App\Http\Controllers\Api\Admin\NewsletterController::class, 'send']);

    // Settings
    Route::get('/settings', [App\Http\Controllers\Api\Admin\SettingsController::class, 'index']);
    Route::post('/settings', [App\Http\Controllers\Api\Admin\SettingsController::class, 'update']);

    // Translation Service
    Route::post('/translate', [TranslationController::class, 'translate']);
});

// Article Routes
Route::get('/articles', [ArticleController::class, 'index']);
Route::get('/articles/{id}', [ArticleController::class, 'show']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/articles', [ArticleController::class, 'store']);
    Route::put('/articles/{id}', [ArticleController::class, 'update']);
    Route::delete('/articles/{id}', [ArticleController::class, 'destroy']);
    
    // Comments
    Route::post('/comments', [CommentController::class, 'store']);
    Route::delete('/comments/{id}', [CommentController::class, 'destroy']);
    
    // Likes
    Route::post('/likes/toggle', [LikeController::class, 'toggle']);
    
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
});

// Public routes for comments and likes
Route::get('/comments', [CommentController::class, 'index']);
Route::get('/likes/check', [LikeController::class, 'check']);

// Newsletter
Route::post('/newsletter/subscribe', [NewsletterController::class, 'subscribe']);

// Tags
Route::get('/tags', [TagController::class, 'index']);

// Categories
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{slug}', [CategoryController::class, 'show']);
