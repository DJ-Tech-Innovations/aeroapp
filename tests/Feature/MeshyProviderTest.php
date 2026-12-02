<?php

use App\Services\MeshyProvider;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

it('asks Meshy for bright, true-to-photo textures by default', function () {
    Http::fake(['api.meshy.ai/*' => Http::response(['result' => 'task-1'])]);
    expect((new MeshyProvider('key', MeshyProvider::DEFAULTS))->create(['data:image/png;base64,AA==']))->toBe('task-1');
    Http::assertSent(fn (Request $r) => $r['texture_prompt'] === MeshyProvider::TEXTURE_PROMPT && strlen($r['texture_prompt']) <= 800);
});

it('sends no texture prompt when the admin clears it', function () {
    Http::fake(['api.meshy.ai/*' => Http::response(['result' => 'task-1'])]);
    (new MeshyProvider('key', [...MeshyProvider::DEFAULTS, 'texturePrompt' => '  ']))->create(['data:image/png;base64,AA==']);
    Http::assertSent(fn (Request $r) => ! isset($r['texture_prompt']));
});
