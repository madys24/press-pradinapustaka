<?php
require_once __DIR__ . '/helpers.php';

try {
    $pdo = getPdo();
    $ownerCount = (int) $pdo->query("SELECT COUNT(*) FROM portal_users WHERE role = 'owner_admin' AND active = 1")->fetchColumn();
    sendJson([
        'ok' => true,
        'mode' => 'mysql',
        'ownerInitialized' => $ownerCount > 0,
    ]);
} catch (Throwable $e) {
    sendJson([
        'ok' => false,
        'error' => 'Koneksi database MySQL gagal diperiksa.',
    ], 500);
}
