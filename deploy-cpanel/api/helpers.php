<?php
/**
 * Security, PDO & Session Helpers - Penerbit Pradina Pustaka
 */

if (!file_exists(__DIR__ . '/config.php')) {
    http_response_code(503);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'ok' => false,
        'error' => 'File config.php belum dikonfigurasi. Salin config.example.php menjadi config.php lalu isi kredensial MySQL.'
    ]);
    exit;
}

require_once __DIR__ . '/config.php';

function sendJson(array $payload, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function getPdo(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }
    $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=' . DB_CHARSET;
    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

function startSecureSession(): void {
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https');

    session_set_cookie_params([
        'lifetime' => 86400 * 7,
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function verifySameOriginMutation(): void {
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if (in_array($method, ['GET', 'HEAD', 'OPTIONS'], true)) {
        return;
    }

    $requestedWith = $_SERVER['HTTP_X_REQUESTED_WITH'] ?? '';
    if (strtolower($requestedWith) !== 'xmlhttprequest') {
        sendJson(['ok' => false, 'error' => 'Permintaan mutasi wajib menyertakan header X-Requested-With.'], 403);
    }

    $serverHost = strtolower($_SERVER['HTTP_HOST'] ?? '');
    if (defined('APP_ALLOWED_HOST') && APP_ALLOWED_HOST !== '') {
        $serverHost = strtolower(APP_ALLOWED_HOST);
    }

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '') {
        $originHost = strtolower((string) parse_url($origin, PHP_URL_HOST));
        $originPort = parse_url($origin, PHP_URL_PORT);
        $originFull = $originPort ? ($originHost . ':' . $originPort) : $originHost;
        if ($originHost !== $serverHost && $originFull !== $serverHost) {
            sendJson(['ok' => false, 'error' => 'Origin permintaan tidak diizinkan.'], 403);
        }
    }
}

function readJsonInput(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function sanitizeSafeUrl(?string $url): ?string {
    if ($url === null || trim($url) === '') {
        return null;
    }
    $trimmed = trim($url);
    $scheme = strtolower((string) parse_url($trimmed, PHP_URL_SCHEME));
    if (!in_array($scheme, ['http', 'https'], true)) {
        return null;
    }
    return $trimmed;
}

function getCurrentAuthenticatedUser(PDO $pdo): ?array {
    startSecureSession();
    if (empty($_SESSION['user_id'])) {
        return null;
    }
    $stmt = $pdo->prepare('SELECT id, name, username, role, specialty, bank_info, active, created_at FROM portal_users WHERE id = ? LIMIT 1');
    $stmt->execute([$_SESSION['user_id']]);
    $user = $stmt->fetch();
    if (!$user || (int) $user['active'] !== 1) {
        $_SESSION = [];
        return null;
    }
    return [
        'id' => $user['id'],
        'name' => $user['name'],
        'username' => $user['username'],
        'role' => $user['role'],
        'specialty' => $user['specialty'] ?? '',
        'bankInfo' => $user['bank_info'] ?? '',
        'active' => (int) $user['active'] === 1,
        'createdAt' => $user['created_at'],
    ];
}

function requireRole(PDO $pdo, array $allowedRoles): array {
    $user = getCurrentAuthenticatedUser($pdo);
    if (!$user) {
        sendJson(['ok' => false, 'error' => 'Sesi login tidak valid atau telah berakhir.'], 401);
    }
    if (!in_array($user['role'], $allowedRoles, true)) {
        sendJson(['ok' => false, 'error' => 'Anda tidak memiliki hak akses untuk tindakan ini.'], 403);
    }
    return $user;
}
