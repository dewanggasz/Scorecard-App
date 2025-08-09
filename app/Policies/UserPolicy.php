<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    /**
     * Otorisasi untuk melihat profil/performa pengguna lain.
     */
    public function view(User $currentUser, User $targetUser): bool
    {
        // Muat relasi role untuk efisiensi
        $currentUser->load('role');

        // PERBAIKAN: Tambahkan pengecekan untuk peran 'qa-trainer'
        return $currentUser->role->name === 'supervisor'
            || $currentUser->role->name === 'qa-trainer'
            || $targetUser->team_leader_id === $currentUser->id;
    }
}


// ============================================================================

// File: app/Policies/FinalScorecardPolicy.php (DIPERBARUI)
// Menambahkan izin untuk QA/Trainer agar bisa memberikan feedback.

namespace App\Policies;

use App\Models\FinalScorecard;
use App\Models\User;

class FinalScorecardPolicy
{
    /**
     * Otorisasi untuk melihat scorecard/komentar.
     */
    public function view(User $user, FinalScorecard $scorecard): bool
    {
        $scorecard->load('user.role');
        $user->load('role');

        // PERBAIKAN: Tambahkan pengecekan untuk peran 'qa-trainer'
        return $user->id === $scorecard->user_id
            || $user->id === $scorecard->user->team_leader_id
            || $user->role->name === 'supervisor'
            || $user->role->name === 'qa-trainer';
    }

    /**
     * Otorisasi untuk menambah komentar.
     */
    public function addComment(User $user, FinalScorecard $scorecard): bool
    {
        $scorecard->load('user.role');
        $user->load('role');

        // PERBAIKAN: Tambahkan pengecekan untuk peran 'qa-trainer'
        return $user->id === $scorecard->user->team_leader_id
            || $user->role->name === 'supervisor'
            || $user->role->name === 'qa-trainer';
    }
}