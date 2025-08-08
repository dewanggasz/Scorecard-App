<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KpiRule extends Model
{
    use HasFactory;

    protected $table = 'kpi_rules';

    protected $fillable = [
        'role_id',
        'kpi_name',
        'level',
        'description',
        'score',
    ];

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }
}
