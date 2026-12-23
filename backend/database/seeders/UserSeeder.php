<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::firstOrCreate(
            ['email' => 'admin@shop.test'],
            ['name' => 'Admin', 'password' => Hash::make('password')]
        );
        $admin->assignRole('admin');

        $manager = User::firstOrCreate(
            ['email' => 'manager@shop.test'],
            ['name' => 'Manager', 'password' => Hash::make('password')]
        );
        $manager->assignRole('manager');

        $user = User::firstOrCreate(
            ['email' => 'user@shop.test'],
            ['name' => 'Test User', 'password' => Hash::make('password')]
        );
        $user->assignRole('user');
    }
}