<?php
// The week's weather as a web page
$week = [
    'Mon' => ['☀️', 11, 24], 'Tue' => ['☀️', 13, 27],
    'Wed' => ['⛅', 16, 29], 'Thu' => ['⛈️', 17, 23],
    'Fri' => ['🌧️', 12, 17], 'Sat' => ['⛅', 9, 18],
    'Sun' => ['☀️', 8, 21],
];
$coldest = min(array_column($week, 1));
?>
<!doctype html>
<style>
body { font: 1.1rem system-ui; color: white; background: #2a5a8a }
p { display: flex; gap: .6rem; align-items: center; margin: .7rem }
b { width: 2.5rem }
i { height: .6rem; border-radius: 1rem;
    background: linear-gradient(90deg, aqua 8rem, gold,
        red calc(8rem + 45vw)) fixed }
</style>
<?php foreach ($week as $day => [$sky, $low, $high]): ?>
<p><b><?= $day ?></b> <?= $sky ?>
<span style="margin-left: <?= ($low - $coldest) * 2 ?>vw"><?= $low ?>°</span>
<i style="width: <?= ($high - $low) * 2 ?>vw"></i> <?= $high ?>°
<?php endforeach ?>
