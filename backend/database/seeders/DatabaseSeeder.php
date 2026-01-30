<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Category;
use App\Models\Tag;
use App\Models\Article;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create Admin User
        $admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'bio' => 'I am the administrator of this news portal.',
            'email_verified_at' => now(),
        ]);

        // Create Regular User
        $user = User::create([
            'name' => 'Regular User',
            'email' => 'user@example.com',
            'password' => bcrypt('password'),
            'role' => 'reader',
            'bio' => 'I love reading news.',
            'email_verified_at' => now(),
        ]);

        // Create Categories
        $categories = [
            'Technology' => 'Latest tech news and trends.',
            'Health' => 'Health tips and medical breakthroughs.',
            'Sports' => 'Scores, stats, and highlights.',
            'Entertainment' => 'Movies, music, and celebrity news.',
            'Science' => 'Discoveries and scientific research.',
        ];

        $categoryObjects = [];
        foreach ($categories as $name => $description) {
            $categoryObjects[] = Category::create([
                'name' => $name,
                'slug' => Str::slug($name),
                'description' => $description,
            ]);
        }

        // Create Tags
        $tags = ['AI', 'Web Development', 'React', 'Laravel', 'Fitness', 'Mental Health', 'Football', 'Movies'];
        $tagObjects = [];
        foreach ($tags as $tagName) {
            $tagObjects[] = Tag::create([
                'name' => $tagName,
                'slug' => Str::slug($tagName),
            ]);
        }

        // Create Articles
        $articles = [
            [
                'title' => 'The Future of AI in 2026',
                'excerpt' => 'Artificial Intelligence is evolving rapidly. Here is what to expect.',
                'content' => 'Artificial Intelligence (AI) continues to reshape industries, from healthcare to finance. In 2026, we expect to see even more autonomous systems and personalized experiences driven by AI...',
                'category_id' => $categoryObjects[0]->id, // Technology
                'featured_image' => null,
                'status' => 'published',
                'published_at' => now(),
            ],
            [
                'title' => 'Top 10 Health Tips for Summer',
                'excerpt' => 'Stay healthy and hydrated this summer with these essential tips.',
                'content' => 'Summer is a great time to be outdoors, but it requires precautions. 1. Drink plenty of water. 2. Wear sunscreen. 3. Eat light meals...',
                'category_id' => $categoryObjects[1]->id, // Health
                'featured_image' => null,
                'status' => 'published',
                'published_at' => now(),
            ],
            [
                'title' => 'Laravel 11 Released',
                'excerpt' => 'The latest version of Laravel brings exciting new features.',
                'content' => 'Laravel 11 introduces a slimmer application structure, per-second rate limiting, and more...',
                'category_id' => $categoryObjects[0]->id, // Technology
                'featured_image' => null,
                'status' => 'published',
                'published_at' => now(),
            ],
        ];

        foreach ($articles as $articleData) {
            $article = Article::create(array_merge($articleData, [
                'user_id' => $admin->id,
                'slug' => Str::slug($articleData['title']),
            ]));

            // Attach random tags
            $article->tags()->attach([
                $tagObjects[rand(0, 3)]->id,
                $tagObjects[rand(4, 7)]->id,
            ]);
        }
    }
}
