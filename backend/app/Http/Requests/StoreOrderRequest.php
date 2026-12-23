<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreOrderRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            // Cifre, razmak, +, -, / i zagrade; barem jedna cifra.
            'phone' => ['required', 'string', 'min:6', 'max:30', 'regex:/^(?=.*\d)[0-9\s+\-\/()]+$/'],
            'shipping_address' => ['required', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:100'],
            'postal_code' => ['required', 'string', 'max:20'],
        ];
    }

    public function messages(): array
    {
        return [
            'first_name.required' => 'Ime je obavezno.',
            'last_name.required' => 'Prezime je obavezno.',
            'phone.required' => 'Broj telefona je obavezan.',
            'phone.min' => 'Broj telefona mora imati najmanje 6 znakova.',
            'phone.regex' => 'Broj telefona smije sadržavati samo cifre, razmak, +, -, / i zagrade.',
            'shipping_address.required' => 'Adresa dostave je obavezna.',
            'city.required' => 'Grad je obavezan.',
            'postal_code.required' => 'Poštanski broj je obavezan.',
        ];
    }
}
