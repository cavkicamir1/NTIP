<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ForgotPasswordRequest;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Requests\ResetPasswordRequest;
use App\Services\AuthService;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class AuthController extends Controller
{
    public function __construct(private AuthService $auth) {}

    #[OA\Post(
        path: '/api/register',
        summary: 'Registracija korisnika',
        tags: ['Auth'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['name', 'email', 'password', 'password_confirmation'],
                properties: [
                    new OA\Property(property: 'name', type: 'string', example: 'Marko'),
                    new OA\Property(property: 'email', type: 'string', example: 'marko@shop.test'),
                    new OA\Property(property: 'password', type: 'string', example: 'password123'),
                    new OA\Property(property: 'password_confirmation', type: 'string', example: 'password123'),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: 'Korisnik registrovan, vraća token'),
            new OA\Response(response: 422, description: 'Greška u validaciji'),
        ]
    )]
    public function register(RegisterRequest $request)
    {
        return response()->json($this->auth->register($request->validated()), 201);
    }

    #[OA\Post(
        path: '/api/login',
        summary: 'Prijava korisnika',
        tags: ['Auth'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['email', 'password'],
                properties: [
                    new OA\Property(property: 'email', type: 'string', example: 'admin@shop.test'),
                    new OA\Property(property: 'password', type: 'string', example: 'password'),
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: 'Uspješna prijava, vraća token'),
            new OA\Response(response: 422, description: 'Neispravni podaci'),
        ]
    )]
    public function login(LoginRequest $request)
    {
        return response()->json($this->auth->login($request->validated()));
    }

    #[OA\Post(
        path: '/api/forgot-password',
        summary: 'Slanje linka za promjenu lozinke na email',
        description: 'Uvijek vraća istu poruku, bez obzira postoji li račun s tom adresom.',
        tags: ['Auth'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['email'],
                properties: [
                    new OA\Property(property: 'email', type: 'string', format: 'email', example: 'marko@shop.test'),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Zahtjev primljen',
                content: new OA\JsonContent(properties: [
                    new OA\Property(
                        property: 'message',
                        type: 'string',
                        example: 'Ako račun s tom email adresom postoji, poslali smo link za promjenu lozinke.'
                    ),
                ])
            ),
            new OA\Response(response: 422, description: 'Greška u validaciji'),
            new OA\Response(response: 429, description: 'Previše pokušaja (najviše 5 u minuti)'),
        ]
    )]
    public function forgotPassword(ForgotPasswordRequest $request)
    {
        $this->auth->sendResetLink($request->validated('email'));

        return response()->json([
            'message' => 'Ako račun s tom email adresom postoji, poslali smo link za promjenu lozinke.',
        ]);
    }

    #[OA\Post(
        path: '/api/reset-password',
        summary: 'Postavljanje nove lozinke pomoću tokena iz maila',
        tags: ['Auth'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['token', 'email', 'password', 'password_confirmation'],
                properties: [
                    new OA\Property(property: 'token', type: 'string', example: 'token-iz-maila'),
                    new OA\Property(property: 'email', type: 'string', format: 'email', example: 'marko@shop.test'),
                    new OA\Property(property: 'password', type: 'string', minLength: 8, example: 'novaLozinka123'),
                    new OA\Property(property: 'password_confirmation', type: 'string', example: 'novaLozinka123'),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Lozinka promijenjena, svi tokeni korisnika obrisani',
                content: new OA\JsonContent(properties: [
                    new OA\Property(property: 'message', type: 'string', example: 'Lozinka je promijenjena. Možeš se prijaviti.'),
                ])
            ),
            new OA\Response(response: 422, description: 'Greška u validaciji ili je link neispravan/istekao'),
            new OA\Response(response: 429, description: 'Previše pokušaja (najviše 5 u minuti)'),
        ]
    )]
    public function resetPassword(ResetPasswordRequest $request)
    {
        $this->auth->resetPassword($request->validated());

        return response()->json(['message' => 'Lozinka je promijenjena. Možeš se prijaviti.']);
    }

    #[OA\Post(
        path: '/api/logout',
        summary: 'Odjava',
        security: [['bearerAuth' => []]],
        tags: ['Auth'],
        responses: [
            new OA\Response(response: 200, description: 'Odjavljen'),
            new OA\Response(response: 401, description: 'Nije prijavljen'),
        ]
    )]
    public function logout(Request $request)
    {
        $this->auth->logout($request->user());

        return response()->json(['message' => 'Odjavljen.']);
    }

    #[OA\Get(
        path: '/api/me',
        summary: 'Podaci o prijavljenom korisniku',
        security: [['bearerAuth' => []]],
        tags: ['Auth'],
        responses: [
            new OA\Response(response: 200, description: 'Podaci o korisniku s rolama'),
            new OA\Response(response: 401, description: 'Nije prijavljen'),
        ]
    )]
    public function me(Request $request)
    {
        return response()->json($request->user()->load('roles'));
    }
}