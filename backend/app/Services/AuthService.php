<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function register(array $data): array
    {
        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
        ]);

        $user->assignRole('user');

        return $this->authResponse($user);
    }

    public function login(array $data): array
    {
        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Neispravni podaci za prijavu.'],
            ]);
        }

        return $this->authResponse($user);
    }

   public function logout(User $user): void
{
    $token = $user->currentAccessToken();

    if ($token) {
        $user->tokens()->where('id', $token->id)->delete();
    }
}

    /**
     * Šalje mail s linkom za promjenu lozinke.
     * Rezultat se namjerno ne vraća, da kontroler ne otkrije postoji li račun.
     */
    public function sendResetLink(string $email): void
    {
        Password::sendResetLink(['email' => $email]);
    }

    /**
     * Postavlja novu lozinku ako su token i email ispravni.
     */
    public function resetPassword(array $data): void
    {
        $status = Password::reset($data, function (User $user, string $password) {
            $user->password = Hash::make($password);
            $user->save();

            // Odjavi korisnika sa svih uređaja (brišu se svi Sanctum tokeni).
            $user->tokens()->delete();

            event(new PasswordReset($user));
        });

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages([
                'email' => ['Link za promjenu lozinke je neispravan ili je istekao.'],
            ]);
        }
    }

    private function authResponse(User $user): array
    {
        return [
            'user' => $user->load('roles'),
            'token' => $user->createToken('api')->plainTextToken,
        ];
    }
}