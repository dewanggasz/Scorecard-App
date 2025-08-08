<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, string $role): Response
    {
        // Cek jika user tidak login, tidak punya peran, atau perannya tidak sesuai
        if (! $request->user() || $request->user()->role->name !== $role) {
            // Jika tidak sesuai, tolak akses
            return response()->json(['message' => 'This action is unauthorized.'], 403); // 403 = Forbidden
        }

        // Jika sesuai, izinkan request melanjutkan
        return $next($request);
    }
}