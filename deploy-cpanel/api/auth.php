<?php
require_once __DIR__ . '/helpers.php';

$pdo = getPdo();
startSecureSession();
verifySameOriginMutation();

$action = $_GET['action'] ?? '';
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($action === 'me' && $method === 'GET') {
    $user = getCurrentAuthenticatedUser($pdo);
    $ownerCount = (int) $pdo->query("SELECT COUNT(*) FROM portal_users WHERE role = 'owner_admin' AND active = 1")->fetchColumn();
    sendJson([
        'ok' => true,
        'user' => $user,
        'ownerInitialized' => $ownerCount > 0,
    ]);
}

if ($action === 'setup_owner' && $method === 'POST') {
    $input = readJsonInput();
    $name = trim((string) ($input['name'] ?? 'Owner & Keuangan Pradina'));
    $username = strtolower(trim((string) ($input['username'] ?? '')));
    $password = (string) ($input['password'] ?? '');

    if ($username === '' || strlen($password) < 8) {
        sendJson(['ok' => false, 'error' => 'Email/username wajib diisi dan sandi minimal 8 karakter.'], 400);
    }

    $pdo->beginTransaction();
    try {
        $existingOwners = (int) $pdo->query("SELECT COUNT(*) FROM portal_users WHERE role = 'owner_admin'")->fetchColumn();
        if ($existingOwners > 0) {
            $pdo->rollBack();
            sendJson(['ok' => false, 'error' => 'Akun Owner utama sudah terdaftar.'], 409);
        }

        $id = 'USR-OWN-' . substr(bin2hex(random_bytes(4)), 0, 6);
        $hash = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('INSERT INTO portal_users (id, name, username, password_hash, role, specialty, active, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, CURDATE())');
        $stmt->execute([$id, $name, $username, $hash, 'owner_admin', 'Pimpinan Redaksi, Keuangan & Rekrutmen']);
        $pdo->commit();

        session_regenerate_id(true);
        $_SESSION['user_id'] = $id;
        sendJson(['ok' => true, 'user' => getCurrentAuthenticatedUser($pdo)]);
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        sendJson(['ok' => false, 'error' => 'Gagal membuat akun Owner awal.'], 500);
    }
}

if ($action === 'login' && $method === 'POST') {
    $input = readJsonInput();
    $username = strtolower(trim((string) ($input['username'] ?? '')));
    $password = (string) ($input['password'] ?? '');

    if ($username === '' || $password === '') {
        sendJson(['ok' => false, 'error' => 'Username dan sandi wajib diisi.'], 400);
    }

    $stmt = $pdo->prepare('SELECT id, password_hash, active FROM portal_users WHERE LOWER(username) = ? LIMIT 1');
    $stmt->execute([$username]);
    $row = $stmt->fetch();

    if (!$row || !password_verify($password, $row['password_hash'])) {
        sendJson(['ok' => false, 'error' => 'Username atau kode akses salah.'], 401);
    }
    if ((int) $row['active'] !== 1) {
        sendJson(['ok' => false, 'error' => 'Akun dinonaktifkan. Hubungi pimpinan Pradina Pustaka.'], 403);
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = $row['id'];
    sendJson(['ok' => true, 'user' => getCurrentAuthenticatedUser($pdo)]);
}

if ($action === 'register_author' && $method === 'POST') {
    $input = readJsonInput();
    $name = trim((string) ($input['name'] ?? ''));
    $username = strtolower(trim((string) ($input['username'] ?? '')));
    $password = (string) ($input['password'] ?? '');

    if ($name === '' || $username === '' || strlen($password) < 6) {
        sendJson(['ok' => false, 'error' => 'Nama, email, dan kode akses (min. 6 karakter) wajib diisi.'], 400);
    }

    $check = $pdo->prepare('SELECT id FROM portal_users WHERE LOWER(username) = ? LIMIT 1');
    $check->execute([$username]);
    if ($check->fetch()) {
        sendJson(['ok' => false, 'error' => 'Email tersebut sudah terdaftar. Silakan masuk melalui formulir login.'], 409);
    }

    $id = 'USR-AUT-' . substr(bin2hex(random_bytes(4)), 0, 6);
    $hash = password_hash($password, PASSWORD_DEFAULT);
    // Registrasi publik dikunci ketat ke peran author saja
    $stmt = $pdo->prepare("INSERT INTO portal_users (id, name, username, password_hash, role, specialty, active, created_at) VALUES (?, ?, ?, ?, 'author', 'Penulis Buku Mandiri & Kolaborasi', 1, CURDATE())");
    $stmt->execute([$id, $name, $username, $hash]);

    session_regenerate_id(true);
    $_SESSION['user_id'] = $id;
    sendJson(['ok' => true, 'user' => getCurrentAuthenticatedUser($pdo)]);
}

if ($action === 'logout' && $method === 'POST') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();
    sendJson(['ok' => true]);
}

if ($action === 'users') {
    $current = requireRole($pdo, ['owner_admin']);

    if ($method === 'GET') {
        $rows = $pdo->query('SELECT id, name, username, role, specialty, bank_info, active, created_at FROM portal_users ORDER BY created_at DESC')->fetchAll();
        $users = array_map(fn($r) => [
            'id' => $r['id'],
            'name' => $r['name'],
            'username' => $r['username'],
            'accessCode' => '••••••••',
            'role' => $r['role'],
            'specialty' => $r['specialty'] ?? '',
            'bankInfo' => $r['bank_info'] ?? '',
            'active' => (int) $r['active'] === 1,
            'createdAt' => $r['created_at'],
        ], $rows);
        sendJson(['ok' => true, 'users' => $users]);
    }

    if ($method === 'POST') {
        $input = readJsonInput();
        $role = (string) ($input['role'] ?? 'admin_freelance');
        if (!in_array($role, ['owner_admin', 'admin_freelance', 'editor', 'author'], true)) {
            sendJson(['ok' => false, 'error' => 'Peran pengguna tidak valid.'], 400);
        }
        $name = trim((string) ($input['name'] ?? ''));
        $username = strtolower(trim((string) ($input['username'] ?? '')));
        $password = (string) ($input['accessCode'] ?? '');
        $specialty = trim((string) ($input['specialty'] ?? ''));
        $bankInfo = trim((string) ($input['bankInfo'] ?? ''));

        if ($name === '' || $username === '' || strlen($password) < 4) {
            sendJson(['ok' => false, 'error' => 'Nama, username, dan kode akses wajib diisi.'], 400);
        }

        $check = $pdo->prepare('SELECT id FROM portal_users WHERE LOWER(username) = ? LIMIT 1');
        $check->execute([$username]);
        if ($check->fetch()) {
            sendJson(['ok' => false, 'error' => 'Username sudah digunakan oleh akun lain.'], 409);
        }

        $prefix = $role === 'admin_freelance' ? 'USR-FA-' : ($role === 'editor' ? 'USR-EDT-' : ($role === 'owner_admin' ? 'USR-OWN-' : 'USR-AUT-'));
        $id = $prefix . substr(bin2hex(random_bytes(3)), 0, 5);
        $hash = password_hash($password, PASSWORD_DEFAULT);

        $stmt = $pdo->prepare('INSERT INTO portal_users (id, name, username, password_hash, role, specialty, bank_info, active, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, CURDATE())');
        $stmt->execute([$id, $name, $username, $hash, $role, $specialty, $bankInfo]);

        sendJson(['ok' => true, 'id' => $id]);
    }

    if ($method === 'PATCH') {
        $input = readJsonInput();
        $targetId = trim((string) ($input['id'] ?? ''));
        if ($targetId === '' || $targetId === $current['id']) {
            sendJson(['ok' => false, 'error' => 'Tidak dapat menonaktifkan akun sendiri.'], 400);
        }
        $stmt = $pdo->prepare('UPDATE portal_users SET active = IF(active = 1, 0, 1) WHERE id = ?');
        $stmt->execute([$targetId]);
        sendJson(['ok' => true]);
    }

    if ($method === 'DELETE') {
        $input = readJsonInput();
        $targetId = trim((string) ($input['id'] ?? ''));
        if ($targetId === '' || $targetId === $current['id']) {
            sendJson(['ok' => false, 'error' => 'Tidak dapat menghapus akun sendiri.'], 400);
        }
        $stmt = $pdo->prepare('DELETE FROM portal_users WHERE id = ?');
        $stmt->execute([$targetId]);
        sendJson(['ok' => true]);
    }
}

sendJson(['ok' => false, 'error' => 'Endpoint autentikasi tidak ditemukan.'], 404);
