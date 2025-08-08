<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FinalScorecard extends Model
{
    use HasFactory;

    protected $table = 'final_scorecards';

    protected $fillable = [
        'user_id',
        'period_id',
        'total_score',
        'details',
    ];

    protected function casts(): array
    {
        return [
            'details' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function period(): BelongsTo
    {
        return $this->belongsTo(ScorecardPeriod::class, 'period_id');
    }

    public function comments(): HasMany
    {
        return $this->hasMany(FeedbackComment::class, 'scorecard_id');
    }
}
