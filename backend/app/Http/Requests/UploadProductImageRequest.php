<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UploadProductImageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // pristup štite rute (role middleware)
    }

    public function rules(): array
    {
        return [
            // max je u kilobajtima: 2048 KB = 2 MB
            'image' => 'required|file|image|mimes:jpg,jpeg,png,webp|max:2048',
        ];
    }

    public function messages(): array
    {
        return [
            'image.required' => 'Odaberi sliku.',
            'image.image' => 'Datoteka mora biti slika.',
            'image.mimes' => 'Slika mora biti JPG, PNG ili WEBP.',
            'image.max' => 'Slika može imati najviše 2 MB.',
            'image.uploaded' => 'Slika nije uploadovana (možda je prevelika).',
        ];
    }
}
