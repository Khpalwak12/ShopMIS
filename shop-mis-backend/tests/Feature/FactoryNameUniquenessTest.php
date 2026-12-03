<?php

namespace Tests\Feature;

use App\Models\Factory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\AuthenticatesApi;
use Tests\TestCase;

class FactoryNameUniquenessTest extends TestCase
{
    use AuthenticatesApi;
    use RefreshDatabase;

    private const DUPLICATE_NAME_MESSAGE = 'په یو نوم دوه Factories نشی زخیره کولای.';

    public function test_rejects_creating_a_factory_with_a_duplicate_name(): void
    {
        Factory::create(['name' => 'Duplicate Factory']);

        $response = $this->postJson('/api/factories', [
            'name' => 'Duplicate Factory',
        ]);

        $response->assertUnprocessable()
            ->assertJsonPath('message', self::DUPLICATE_NAME_MESSAGE)
            ->assertJsonPath('errors.name.0', self::DUPLICATE_NAME_MESSAGE);

        $this->assertDatabaseCount('factories', 1);
    }

    public function test_rejects_updating_a_factory_to_another_factory_name(): void
    {
        $factory = Factory::create(['name' => 'Original Factory']);
        Factory::create(['name' => 'Other Factory']);

        $response = $this->putJson("/api/factories/{$factory->id}", [
            'name' => 'Other Factory',
        ]);

        $response->assertUnprocessable()
            ->assertJsonPath('message', self::DUPLICATE_NAME_MESSAGE)
            ->assertJsonPath('errors.name.0', self::DUPLICATE_NAME_MESSAGE);

        $this->assertDatabaseHas('factories', [
            'id' => $factory->id,
            'name' => 'Original Factory',
        ]);
    }

    public function test_allows_updating_a_factory_without_changing_its_name(): void
    {
        $factory = Factory::create([
            'name' => 'Original Factory',
            'phone' => '111',
        ]);

        $response = $this->putJson("/api/factories/{$factory->id}", [
            'name' => 'Original Factory',
            'phone' => '222',
        ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('message', 'Factory updated successfully.');

        $this->assertDatabaseHas('factories', [
            'id' => $factory->id,
            'name' => 'Original Factory',
            'phone' => '222',
        ]);
    }
}
