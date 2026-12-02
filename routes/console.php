<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Packs published with a "min app version" above the deployed app can never be installed, so learners stay stuck on
// an older pack. Lists them; with --fix, lowers them to the deployed app version (the checksum covers only the payload).
Artisan::command('packs:check-min-app {--fix : Lower impossible minimum app versions to the deployed app version}', function () {
    $app = config('aeroapp.version');
    $bad = App\Models\ContentPack::sorted()->filter(fn ($p) => App\Domain\Semver::compare($p->min_app_version, $app) > 0);
    $this->table(['Pack', 'Needs app', 'Published'], App\Models\ContentPack::sorted()->map(fn ($p) => [$p->version, $p->min_app_version, $p->is_published ? 'yes' : 'no'])->all());
    if ($bad->isEmpty()) {
        return $this->info("Every pack can be installed by the deployed app (v{$app}).");
    }
    $this->warn('Not installable by the deployed app v'.$app.': '.$bad->pluck('version')->join(', '));
    if (! $this->option('fix')) {
        return $this->line('Run again with --fix to set their minimum app version to '.$app.'.');
    }
    $bad->each(fn ($p) => $p->update(['min_app_version' => $app]));
    $this->info("Fixed. Learners can now install these packs from Settings → Content updates.");
})->purpose('Find (and optionally fix) content packs that need an app version that is not deployed');
