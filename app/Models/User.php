<?php // Pastikan tag pembuka PHP ada di awal file

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Laravel\Sanctum\HasApiTokens; // <-- TAMBAHKAN INI

class User extends Authenticatable
{
    // Tambahkan HasApiTokens di sini
    use HasFactory, Notifiable, HasApiTokens; // <-- UBAH BARIS INI

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'unique_id',
        'name',
        'email',
        'password',
        'role_id',
        'team_leader_id',
        'join_date',
        'is_active',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'join_date' => 'date',
            'is_active' => 'boolean',
        ];
    }

    /**
     * A user belongs to a role.
     */
    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }
    
    /**
     * An agent belongs to a team leader.
     */
    public function teamLeader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'team_leader_id');
    }
    

    /**
     * A team leader has many agents.
     */
    public function agents(): HasMany
    {
        return $this->hasMany(User::class, 'team_leader_id');
    }

    /**
     * A user has many final scorecards.
     */
    public function finalScorecards(): HasMany
    {
        return $this->hasMany(FinalScorecard::class);
    }

    /**
     * Cek apakah user memiliki hak akses tertentu.
     */
    public function hasPermission(string $permissionName): bool
    {
        return $this->role->permissions()->where('name', $permissionName)->exists();
    }
    
}