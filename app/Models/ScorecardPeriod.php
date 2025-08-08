<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ScorecardPeriod extends Model
{
    use HasFactory;

    protected $table = 'scorecard_periods';

    protected $fillable = [
        'month',
        'year',
        'status',
    ];
}
