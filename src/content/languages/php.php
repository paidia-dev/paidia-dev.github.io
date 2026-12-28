<?php
$prices = ['tea' => 2.5, 'coffee' => 3.2, 'cake' => 4];
?>
<h1><?= count($prices) ?> things to order</h1>
<ul>
<?php foreach ($prices as $name => $price): ?>
  <li><?= ucfirst($name) ?>: <?= number_format($price, 2) ?> €</li>
<?php endforeach ?>
</ul>
