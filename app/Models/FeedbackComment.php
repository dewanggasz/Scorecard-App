<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FeedbackComment extends Model
{
    use HasFactory;

    protected $table = 'feedback_comments';

    protected $fillable = [
        'scorecard_id',
        'commenter_id',
        'comment',
    ];

    public function scorecard(): BelongsTo
    {
        return $this->belongsTo(FinalScorecard::class, 'scorecard_id');
    }

    public function commenter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'commenter_id');
    }
}
