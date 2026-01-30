<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use App\Models\Setting;

class TranslationService
{
    /**
     * Translate text using MyMemory API.
     *
     * @param string $text The text to translate
     * @param string $sourceLang Source language code (e.g., 'bn', 'en')
     * @param string $targetLang Target language code (e.g., 'en', 'bn')
     * @return string|null Translated text or null on failure
     */
    public function translate(string $text, string $sourceLang, string $targetLang): ?string
    {
        try {
            $url = 'https://api.mymemory.translated.net/get';
            $params = [
                'q' => $text,
                'langpair' => "{$sourceLang}|{$targetLang}",
            ];

            // Add email if configured in settings to increase usage limit
            $emailSetting = Setting::where('key', 'translation_email')->first();
            if ($emailSetting && !empty($emailSetting->value)) {
                $params['de'] = $emailSetting->value;
            }

            $response = Http::get($url, $params);

            if ($response->successful()) {
                $data = $response->json();
                
                if (isset($data['responseData']['translatedText'])) {
                    return $data['responseData']['translatedText'];
                }
            }
            
            Log::warning('Translation failed', [
                'text' => $text,
                'pair' => "{$sourceLang}|{$targetLang}",
                'response' => $response->body()
            ]);
            
            return null;
        } catch (\Exception $e) {
            Log::error('Translation exception: ' . $e->getMessage());
            return null;
        }
    }
}
