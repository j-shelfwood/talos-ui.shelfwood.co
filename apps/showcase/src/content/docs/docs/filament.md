---
title: Filament 5
description: Skin a Filament 5 panel with Talos UI, including the client brand.
---

`@j_shelfwood/talos-ui/filament.css` skins a Filament 5 panel. Filament's
`--primary-*` ramp follows the talos brand (shade 600, the primary button
fill, is the brand itself), `--gray-*` the talos neutrals, and
`--danger/-warning/-success/-info-*` the talos bands. The body, topbar,
sidebar, sections, tables, inputs and modals take talos surfaces, square edges
and Oxanium headings; buttons, badges and dropdown panels are chamfered, and
containers stay unclipped so Filament's select and action dropdowns still show.

Filament's `.dark` class maps to the talos dark scheme and its absence to the
[light scheme](/docs/theming/light-scheme/), so `->darkMode()` and the theme
switcher keep working.

## Install

The theme needs Filament's Tailwind 4 panel theme (`php artisan make:filament-theme`).

```sh
bun add @j_shelfwood/talos-ui
```

In the panel theme file, after the vendor import:

```css
/* resources/css/filament/admin/theme.css */
@import '../../../../vendor/filament/filament/resources/css/theme.css';
@import '@j_shelfwood/talos-ui/filament.css';
/* equivalent: @import '../../../../node_modules/@j_shelfwood/talos-ui/src/filament/theme.css'; */
```

Without a brand the panel uses the talos accent as its primary.

## The brand

The panel provider sets the brand twice: for Filament's PHP colour logic
(`->colors()`) and for talos, through a render hook that writes
`data-talos-brand`, `--talos-brand-hsl` and `data-talos-brand-ink` on `<html>`
before the body paints. Livewire navigation keeps `<html>`, so it survives
`->spa()`.

```php
use App\Support\TalosBrand;
use Filament\Support\Colors\Color;
use Filament\View\PanelsRenderHook;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\HtmlString;

$panel
    ->viteTheme('resources/css/filament/admin/theme.css')
    ->colors(['primary' => Color::hex('#f47b20')])
    ->renderHook(PanelsRenderHook::HEAD_END, function (): HtmlString {
        $brand = TalosBrand::from('#f47b20');

        return new HtmlString(sprintf(
            '<script nonce="%s">(e=>{e.dataset.talosBrand="";e.dataset.talosBrandInk="%s";e.style.setProperty("--talos-brand-hsl","%s")})(document.documentElement)</script>',
            Vite::cspNonce(), $brand['ink'], $brand['hsl'],
        ));
    });
```

`TalosBrand` is the PHP port of [`brandChannels()` and `brandInk()`](/docs/theming/brand/#the-ink-brandink):
the `--talos-brand-hsl` triple and the ink with the higher WCAG contrast
between 2% grey and white. The package's test suite runs this class against
the JS helpers.

```php
<?php

namespace App\Support;

final class TalosBrand
{
    /** @return array{hsl: string, ink: 'dark'|'light'} */
    public static function from(string $hex): array
    {
        $hex = ltrim($hex, '#');
        $hex = strlen($hex) === 3 ? preg_replace('/(.)/', '$1$1', $hex) : $hex;
        [$r, $g, $b] = array_map(fn ($c) => hexdec($c) / 255, str_split($hex, 2));
        $lum = fn (float ...$c) => array_sum(array_map(fn ($v, $w) => $w * ($v <= 0.04045 ? $v / 12.92 : (($v + 0.055) / 1.055) ** 2.4), $c, [0.2126, 0.7152, 0.0722]));
        $y = $lum($r, $g, $b);
        $ink = 1.05 / ($y + 0.05) > ($y + 0.05) / ($lum(0.02, 0.02, 0.02) + 0.05) ? 'light' : 'dark';
        [$max, $min] = [max($r, $g, $b), min($r, $g, $b)];
        [$l, $d] = [($max + $min) / 2, $max - $min];
        $s = $d == 0 ? 0 : $d / (1 - abs(2 * $l - 1));
        $h = $d == 0 ? 0 : match ($max) { $r => fmod(($g - $b) / $d + 6, 6), $g => ($b - $r) / $d + 2, default => ($r - $g) / $d + 4 };

        return ['hsl' => sprintf('%s %s%% %s%%', round($h * 60, 1), round($s * 100, 1), round($l * 100, 1)), 'ink' => $ink];
    }
}
```

A filled primary button paints the brand with `--talos-text-on-brand`, and a
filled status button its band with the page ink, whatever text shade Filament
picked from its own palette.

## Dark brands

A dark brand (for example `#003b73`) in the dark scheme puts dark accent text
on near-black: links, active navigation and focus edges lose contrast. Give a
panel with a dark brand the light scheme (`->darkMode(false)`).
