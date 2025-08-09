<?php

namespace App\Policies;

use App\Models\FinalScorecard;
use App\Models\User;

class FinalScorecardPolicy
{
    /**
     * Determine whether the user can view the model.
     * Otorisasi untuk melihat scorecard/komentar.
     */
    public function view(User $user, FinalScorecard $scorecard): bool
    {
        // Muat relasi yang dibutuhkan untuk pengecekan
        $scorecard->load('user.role');
        $user->load('role');

        // User bisa melihat jika itu scorecard miliknya,
        // atau jika dia adalah Team Leader dari pemilik scorecard,
        // atau jika dia adalah Supervisor,
        // atau jika dia adalah QA/Trainer.
        return $user->id === $scorecard->user_id
            || $user->id === $scorecard->user->team_leader_id
            || $user->role->name === 'supervisor'
            || $user->role->name === 'qa-trainer';
    }

    /**
     * Determine whether the user can add a comment to the model.
     * Otorisasi untuk menambah komentar.
     */
    public function addComment(User $user, FinalScorecard $scorecard): bool
    {
        // Muat relasi yang dibutuhkan untuk pengecekan
        $scorecard->load('user.role');
        $user->load('role');

        // User bisa berkomentar jika dia adalah Team Leader dari pemilik scorecard,
        // atau jika dia adalah Supervisor,
        // atau jika dia adalah QA/Trainer.
        return $user->id === $scorecard->user->team_leader_id
            || $user->role->name === 'supervisor'
            || $user->role->name === 'qa-trainer';
    }
}