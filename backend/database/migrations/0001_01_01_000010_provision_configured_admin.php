<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

return new class extends Migration
{
    public function up(): void
    {
        $email = mb_strtolower(trim((string) config('admin.email')));
        $password = config('admin.password');

        if ($email === '' && ($password === null || $password === '')) {
            return;
        }

        if (! filter_var($email, FILTER_VALIDATE_EMAIL) || ! is_string($password)
            || $password === '' || strlen($password) > 72 || str_contains($password, "\0")) {
            throw new RuntimeException('Set a valid ADMIN_EMAIL and a non-empty ADMIN_PASSWORD of up to 72 bytes.');
        }

        $existing = DB::table('users')->where('email', $email)->first();

        if ($existing !== null) {
            if (! $existing->is_admin) {
                throw new RuntimeException('ADMIN_EMAIL already belongs to a non-admin account.');
            }

            return;
        }

        DB::table('users')->insert([
            'name' => config('admin.name'),
            'email' => $email,
            'password' => Hash::make($password),
            'is_admin' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        // Keep administrator accounts when this provisioning migration is rolled back.
    }
};
