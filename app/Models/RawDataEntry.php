<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RawDataEntry extends Model
{
    use HasFactory;

    protected $table = 'raw_data_entries';

    protected $fillable = [
        'user_id',
        'period_id',
        'kpi_name',
        'value',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function period(): BelongsTo
    {
        return $this->belongsTo(ScorecardPeriod::class, 'period_id');
    }
}
