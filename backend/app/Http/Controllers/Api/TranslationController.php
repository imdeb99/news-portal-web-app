<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\TranslationService;
use Illuminate\Http\Request;

class TranslationController extends Controller
{
    protected $translationService;

    public function __construct(TranslationService $translationService)
    {
        $this->translationService = $translationService;
    }

    public function translate(Request $request)
    {
        $request->validate([
            'text' => 'required|string',
            'source_lang' => 'required|string|size:2',
            'target_lang' => 'required|string|size:2',
        ]);

        $text = $request->input('text');
        $sourceLang = $request->input('source_lang');
        $targetLang = $request->input('target_lang');

        $translatedText = $this->translationService->translate($text, $sourceLang, $targetLang);

        if ($translatedText) {
            return response()->json([
                'success' => true,
                'data' => [
                    'translated_text' => $translatedText
                ]
            ]);
        }

        return response()->json([
            'success' => false,
            'message' => 'Translation failed'
        ], 500);
    }
}
