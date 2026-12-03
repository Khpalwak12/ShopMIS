<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'username', 'email', 'password', 'role_id', 'is_active'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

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
            'is_active' => 'boolean',
        ];
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    public function hasPermission(string $permission): bool
    {
        $role = $this->relationLoaded('role')
            ? $this->role
            : $this->role()->with('permissions')->first();

        if (! $role) {
            return false;
        }

        if ($role->is_full_access) {
            return true;
        }

        return $role->permissions
            ->contains('name', $permission);
    }

    /**
     * @return array<int, string>
     */
    public function permissionNames(): array
    {
        $role = $this->relationLoaded('role')
            ? $this->role
            : $this->role()->with('permissions')->first();

        if (! $role) {
            return [];
        }

        if ($role->is_full_access) {
            return Permission::query()
                ->orderBy('name')
                ->pluck('name')
                ->all();
        }

        return $role->permissions
            ->pluck('name')
            ->sort()
            ->values()
            ->all();
    }
}
