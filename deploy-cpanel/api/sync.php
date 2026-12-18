<?php
require_once __DIR__ . '/helpers.php';

$pdo = getPdo();
startSecureSession();
verifySameOriginMutation();

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($method === 'GET') {
    $currentUser = getCurrentAuthenticatedUser($pdo);

    $booksRows = $pdo->query('SELECT * FROM book_projects ORDER BY start_date DESC')->fetchAll();
    $bookProjects = array_map(fn($r) => [
        'id' => $r['id'],
        'slug' => $r['slug'] ?: null,
        'title' => $r['title'],
        'author' => $r['author'],
        'coAuthors' => json_decode($r['co_authors_json'] ?? '[]', true) ?: [],
        'type' => $r['type'],
        'genre' => $r['genre'],
        'coverImage' => $r['cover_image'],
        'synopsis' => $r['synopsis'],
        'currentStep' => (int) $r['current_step'],
        'startDate' => $r['start_date'],
        'targetCompleteDate' => $r['target_complete_date'],
        'percentage' => (int) $r['percentage'],
        'editorNote' => $r['editor_note'],
        'pricePrint' => (int) $r['price_print'],
        'priceEbook' => (int) $r['price_ebook'],
        'isbnStatus' => $r['isbn_status'],
        'isbnNumber' => $r['isbn_number'],
        'ratings' => $r['ratings'] !== null ? (float) $r['ratings'] : 4.8,
        'salesCountPrint' => (int) $r['sales_count_print'],
        'salesCountEbook' => (int) $r['sales_count_ebook'],
        'authorBio' => $r['author_bio'],
        'authorPhoto' => $r['author_photo'],
        'authorCitations' => json_decode($r['author_citations_json'] ?? '[]', true) ?: [],
        'previewPages' => json_decode($r['preview_pages_json'] ?? '[]', true) ?: [],
        'milestones' => json_decode($r['milestones_json'] ?? '[]', true) ?: [],
        'updatesLog' => json_decode($r['updates_log_json'] ?? '[]', true) ?: [],
        'comments' => json_decode($r['comments_json'] ?? '[]', true) ?: [],
    ], $booksRows);

    $collabRows = $pdo->query('SELECT * FROM collab_projects ORDER BY target_publish_date DESC')->fetchAll();
    $collabProjects = array_map(fn($r) => [
        'id' => $r['id'],
        'title' => $r['title'],
        'genre' => $r['genre'],
        'synopsis' => $r['synopsis'],
        'coverImage' => $r['cover_image'],
        'editorName' => $r['editor_name'],
        'slotsTotal' => (int) $r['slots_total'],
        'slotsFilled' => (int) $r['slots_filled'],
        'feePerSlot' => (int) $r['fee_per_slot'],
        'benefits' => json_decode($r['benefits_json'] ?? '[]', true) ?: [],
        'registeredAuthors' => json_decode($r['registered_authors_json'] ?? '[]', true) ?: [],
        'status' => $r['status'],
        'targetPublishDate' => $r['target_publish_date'],
        'chapters' => json_decode($r['chapters_json'] ?? '[]', true) ?: [],
    ], $collabRows);

    $pkgRows = $pdo->query('SELECT * FROM publish_packages ORDER BY sort_order ASC, price ASC')->fetchAll();
    $publishPackages = array_map(fn($r) => [
        'id' => $r['id'],
        'packageName' => $r['package_name'],
        'price' => (int) $r['price'],
        'features' => json_decode($r['features_json'] ?? '[]', true) ?: [],
        'isPopular' => (int) $r['is_popular'] === 1,
        'targetDays' => (int) $r['target_days'],
    ], $pkgRows);

    $settingsRows = $pdo->query('SELECT setting_key, setting_value FROM app_settings')->fetchAll();
    $settings = [];
    foreach ($settingsRows as $sr) {
        $settings[$sr['setting_key']] = $sr['setting_value'];
    }

    $hkiRegistrations = [];
    $transactions = [];
    $freelanceAssignments = [];
    $freelancePayouts = [];

    if ($currentUser) {
        $role = $currentUser['role'];

        if (in_array($role, ['owner_admin', 'editor', 'admin_freelance'], true)) {
            $hkiRows = $pdo->query('SELECT * FROM hki_registrations ORDER BY submitted_at DESC')->fetchAll();
        } else {
            $stmtHki = $pdo->prepare('SELECT * FROM hki_registrations WHERE holder_name LIKE ? ORDER BY submitted_at DESC');
            $stmtHki->execute(['%' . $currentUser['name'] . '%']);
            $hkiRows = $stmtHki->fetchAll();
        }

        $hkiRegistrations = array_map(fn($r) => [
            'id' => $r['id'],
            'bookId' => $r['book_id'],
            'title' => $r['title'],
            'creationSubType' => $r['creation_sub_type'],
            'holderCategory' => $r['holder_category'],
            'holderName' => $r['holder_name'],
            'holderTaxId' => $r['holder_tax_id'],
            'firstPublishedDate' => $r['first_published_date'],
            'firstPublishedCity' => $r['first_published_city'],
            'description' => $r['description'],
            'driveFolderUrl' => $r['drive_folder_url'],
            'creators' => json_decode($r['creators_json'] ?? '[]', true) ?: [],
            'checklist' => json_decode($r['checklist_json'] ?? '{}', true) ?: [],
            'status' => $r['status'],
            'ecNumber' => $r['ec_number'],
            'submittedAt' => $r['submitted_at'],
            'notes' => $r['notes'],
        ], $hkiRows);

        if (in_array($role, ['owner_admin', 'author'], true)) {
            $txRows = $pdo->query('SELECT * FROM sales_transactions ORDER BY tx_date DESC')->fetchAll();
            $transactions = array_map(fn($r) => [
                'id' => $r['id'],
                'bookId' => $r['book_id'],
                'bookTitle' => $r['book_title'],
                'buyerName' => $r['buyer_name'],
                'type' => $r['type'],
                'amount' => (int) $r['amount'],
                'date' => $r['tx_date'],
                'status' => $r['status'],
                'source' => $r['source'],
            ], $txRows);
        }

        if ($role === 'owner_admin') {
            $faRows = $pdo->query('SELECT * FROM freelance_assignments ORDER BY assigned_date DESC')->fetchAll();
            $fpRows = $pdo->query('SELECT * FROM freelance_payouts ORDER BY requested_at DESC')->fetchAll();
        } elseif ($role === 'admin_freelance') {
            // Admin freelance hanya melihat proyek yang ditugaskan kepadanya; tidak pernah diberi pagu maksimal
            $stmtFa = $pdo->prepare('SELECT * FROM freelance_assignments WHERE freelancer_name = ? ORDER BY assigned_date DESC');
            $stmtFa->execute([$currentUser['name']]);
            $faRows = $stmtFa->fetchAll();

            $stmtFp = $pdo->prepare('SELECT * FROM freelance_payouts WHERE freelancer_name = ? ORDER BY requested_at DESC');
            $stmtFp->execute([$currentUser['name']]);
            $fpRows = $stmtFp->fetchAll();
        } else {
            $faRows = [];
            $fpRows = [];
        }

        $freelanceAssignments = array_map(fn($r) => [
            'id' => $r['id'],
            'bookId' => $r['book_id'],
            'freelancerName' => $r['freelancer_name'],
            'freelancerBank' => $r['freelancer_bank'],
            'packageName' => $r['package_name'],
            'assignedDate' => $r['assigned_date'],
            'deadlineDate' => $r['deadline_date'],
            'onTimeBonus' => (int) $r['on_time_bonus'],
            'bonusStatus' => $r['bonus_status'],
            'stages' => json_decode($r['stages_json'] ?? '[]', true) ?: [],
            'mouNumber' => $r['mou_number'],
            'turnitinScore' => $r['turnitin_score'] !== null ? (int) $r['turnitin_score'] : null,
            'hkiNumber' => $r['hki_number'],
            'printSpecs' => json_decode($r['print_specs_json'] ?? '{}', true) ?: [],
            'publicationChannels' => json_decode($r['publication_channels_json'] ?? '[]', true) ?: [],
        ], $faRows);

        $freelancePayouts = array_map(fn($r) => [
            'id' => $r['id'],
            'assignmentId' => $r['assignment_id'],
            'bookId' => $r['book_id'],
            'bookTitle' => $r['book_title'],
            'freelancerName' => $r['freelancer_name'],
            'bankInfo' => $r['bank_info'],
            'stageKey' => $r['stage_key'],
            'stageTitle' => $r['stage_title'],
            'amount' => (int) $r['amount'],
            'requestedAt' => $r['requested_at'],
            'paidAt' => $r['paid_at'],
            'status' => $r['status'],
            'transferRef' => $r['transfer_ref'],
        ], $fpRows);
    }

    sendJson([
        'ok' => true,
        'bookProjects' => $bookProjects,
        'collabProjects' => $collabProjects,
        'publishPackages' => $publishPackages,
        'hkiRegistrations' => $hkiRegistrations,
        'transactions' => $transactions,
        'freelanceAssignments' => $freelanceAssignments,
        'freelancePayouts' => $freelancePayouts,
        'royaltyPercentage' => (int) ($settings['royalty_percentage'] ?? 45),
        'printBaseCost' => (int) ($settings['print_base_cost'] ?? 35000),
    ]);
}

if ($method === 'POST') {
    $input = readJsonInput();
    $action = (string) ($input['action'] ?? '');

    if ($action === 'submit_manuscript') {
        $book = $input['book'] ?? null;
        if (!is_array($book) || empty($book['id']) || empty($book['title']) || empty($book['author'])) {
            sendJson(['ok' => false, 'error' => 'Data naskah tidak lengkap.'], 400);
        }
        $cover = sanitizeSafeUrl($book['coverImage'] ?? null);
        $stmt = $pdo->prepare('INSERT INTO book_projects (id, slug, title, author, co_authors_json, type, genre, cover_image, synopsis, current_step, start_date, target_complete_date, percentage, editor_note, price_print, price_ebook, isbn_status, isbn_number, author_bio, author_citations_json, preview_pages_json, milestones_json, updates_log_json, comments_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([
            (string) $book['id'],
            isset($book['slug']) ? (string) $book['slug'] : null,
            (string) $book['title'],
            (string) $book['author'],
            json_encode($book['coAuthors'] ?? []),
            ($book['type'] ?? 'mandiri') === 'kolaborasi' ? 'kolaborasi' : 'mandiri',
            (string) ($book['genre'] ?? 'Buku Ajar'),
            $cover,
            (string) ($book['synopsis'] ?? ''),
            (int) ($book['currentStep'] ?? 1),
            (string) ($book['startDate'] ?? date('Y-m-d')),
            (string) ($book['targetCompleteDate'] ?? date('Y-m-d', strtotime('+30 days'))),
            (int) ($book['percentage'] ?? 10),
            (string) ($book['editorNote'] ?? ''),
            (int) ($book['pricePrint'] ?? 0),
            (int) ($book['priceEbook'] ?? 0),
            (string) ($book['isbnStatus'] ?? 'pengajuan'),
            (string) ($book['isbnNumber'] ?? ''),
            (string) ($book['authorBio'] ?? ''),
            json_encode($book['authorCitations'] ?? []),
            json_encode($book['previewPages'] ?? []),
            json_encode($book['milestones'] ?? []),
            json_encode($book['updatesLog'] ?? []),
            json_encode($book['comments'] ?? []),
        ]);
        sendJson(['ok' => true]);
    }

    if ($action === 'update_books') {
        requireRole($pdo, ['owner_admin', 'editor', 'admin_freelance']);
        $books = $input['books'] ?? [];
        if (!is_array($books)) {
            sendJson(['ok' => false, 'error' => 'Format daftar buku tidak valid.'], 400);
        }
        $stmt = $pdo->prepare('REPLACE INTO book_projects (id, slug, title, author, co_authors_json, type, genre, cover_image, synopsis, current_step, start_date, target_complete_date, percentage, editor_note, price_print, price_ebook, isbn_status, isbn_number, ratings, sales_count_print, sales_count_ebook, author_bio, author_photo, author_citations_json, preview_pages_json, milestones_json, updates_log_json, comments_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        foreach ($books as $b) {
            if (!is_array($b) || empty($b['id'])) continue;
            $stmt->execute([
                (string) $b['id'],
                isset($b['slug']) ? (string) $b['slug'] : null,
                (string) ($b['title'] ?? ''),
                (string) ($b['author'] ?? ''),
                json_encode($b['coAuthors'] ?? []),
                ($b['type'] ?? 'mandiri') === 'kolaborasi' ? 'kolaborasi' : 'mandiri',
                (string) ($b['genre'] ?? ''),
                sanitizeSafeUrl($b['coverImage'] ?? null),
                (string) ($b['synopsis'] ?? ''),
                (int) ($b['currentStep'] ?? 1),
                (string) ($b['startDate'] ?? date('Y-m-d')),
                (string) ($b['targetCompleteDate'] ?? date('Y-m-d')),
                (int) ($b['percentage'] ?? 10),
                (string) ($b['editorNote'] ?? ''),
                (int) ($b['pricePrint'] ?? 0),
                (int) ($b['priceEbook'] ?? 0),
                (string) ($b['isbnStatus'] ?? 'pengajuan'),
                (string) ($b['isbnNumber'] ?? ''),
                isset($b['ratings']) ? (float) $b['ratings'] : 4.8,
                (int) ($b['salesCountPrint'] ?? 0),
                (int) ($b['salesCountEbook'] ?? 0),
                (string) ($b['authorBio'] ?? ''),
                sanitizeSafeUrl($b['authorPhoto'] ?? null),
                json_encode($b['authorCitations'] ?? []),
                json_encode($b['previewPages'] ?? []),
                json_encode($b['milestones'] ?? []),
                json_encode($b['updatesLog'] ?? []),
                json_encode($b['comments'] ?? []),
            ]);
        }
        sendJson(['ok' => true]);
    }

    if ($action === 'save_hki') {
        $item = $input['registration'] ?? null;
        if (!is_array($item) || empty($item['id']) || empty($item['title'])) {
            sendJson(['ok' => false, 'error' => 'Data pendaftaran HKI tidak lengkap.'], 400);
        }
        $driveUrl = sanitizeSafeUrl($item['driveFolderUrl'] ?? null);
        $stmt = $pdo->prepare('REPLACE INTO hki_registrations (id, book_id, title, creation_sub_type, holder_category, holder_name, holder_tax_id, first_published_date, first_published_city, description, drive_folder_url, creators_json, checklist_json, status, ec_number, submitted_at, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([
            (string) $item['id'],
            $item['bookId'] ?? null,
            (string) $item['title'],
            (string) ($item['creationSubType'] ?? 'Buku'),
            (string) ($item['holderCategory'] ?? 'Perorangan'),
            (string) ($item['holderName'] ?? ''),
            $item['holderTaxId'] ?? null,
            (string) ($item['firstPublishedDate'] ?? date('Y-m-d')),
            (string) ($item['firstPublishedCity'] ?? 'Sukoharjo'),
            (string) ($item['description'] ?? ''),
            $driveUrl,
            json_encode($item['creators'] ?? []),
            json_encode($item['checklist'] ?? []),
            (string) ($item['status'] ?? 'menunggu_verifikasi'),
            $item['ecNumber'] ?? null,
            (string) ($item['submittedAt'] ?? date('Y-m-d')),
            $item['notes'] ?? null,
        ]);
        sendJson(['ok' => true]);
    }

    if ($action === 'save_freelance_payout') {
        requireRole($pdo, ['owner_admin', 'admin_freelance']);
        $payout = $input['payout'] ?? null;
        if (!is_array($payout) || empty($payout['id']) || empty($payout['bookId'])) {
            sendJson(['ok' => false, 'error' => 'Data pengajuan honor tidak lengkap.'], 400);
        }

        $pdo->beginTransaction();
        try {
            // Penegakan batas pagu honor per 1 judul buku murni di server
            $sumStmt = $pdo->prepare('SELECT COALESCE(SUM(amount), 0) FROM freelance_payouts WHERE book_id = ? AND id <> ?');
            $sumStmt->execute([(string) $payout['bookId'], (string) $payout['id']]);
            $existingTotal = (int) $sumStmt->fetchColumn();
            $requestedAmount = max(0, (int) ($payout['amount'] ?? 0));

            if ($existingTotal + $requestedAmount > MAX_FREELANCE_FEE_PER_BOOK) {
                $pdo->rollBack();
                sendJson(['ok' => false, 'error' => 'Akumulasi honor produksi untuk proyek buku ini telah mencapai batas ketentuan penerbit.'], 422);
            }

            $stmt = $pdo->prepare('REPLACE INTO freelance_payouts (id, assignment_id, book_id, book_title, freelancer_name, bank_info, stage_key, stage_title, amount, requested_at, paid_at, status, transfer_ref) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $stmt->execute([
                (string) $payout['id'],
                (string) ($payout['assignmentId'] ?? ''),
                (string) $payout['bookId'],
                (string) ($payout['bookTitle'] ?? ''),
                (string) ($payout['freelancerName'] ?? ''),
                (string) ($payout['bankInfo'] ?? ''),
                (string) ($payout['stageKey'] ?? ''),
                (string) ($payout['stageTitle'] ?? ''),
                $requestedAmount,
                (string) ($payout['requestedAt'] ?? date('Y-m-d')),
                $payout['paidAt'] ?? null,
                (string) ($payout['status'] ?? 'pending_review'),
                $payout['transferRef'] ?? null,
            ]);
            $pdo->commit();
            sendJson(['ok' => true]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            sendJson(['ok' => false, 'error' => 'Gagal menyimpan catatan honor produksi.'], 500);
        }
    }

    if ($action === 'save_settings') {
        requireRole($pdo, ['owner_admin']);
        $royalty = max(0, min(100, (int) ($input['royaltyPercentage'] ?? 45)));
        $printBase = max(1000, (int) ($input['printBaseCost'] ?? 35000));
        $stmt = $pdo->prepare('REPLACE INTO app_settings (setting_key, setting_value) VALUES (?, ?)');
        $stmt->execute(['royalty_percentage', (string) $royalty]);
        $stmt->execute(['print_base_cost', (string) $printBase]);
        sendJson(['ok' => true]);
    }

    sendJson(['ok' => false, 'error' => 'Aksi sinkronisasi tidak dikenali.'], 400);
}

sendJson(['ok' => false, 'error' => 'Metode HTTP tidak didukung.'], 405);
