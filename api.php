<?php
/**
 * API Backend for PKKII Web App
 * Ensure db_config.php exists in the same directory.
 */

// --- LOAD DATABASE CONFIGURATION ---
require_once 'db_config.php';

// --- CORS HEADERS & CACHE CONTROL ---
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, PUT, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Prevent Caching (Fixes issue where devices show different data due to old cache)
header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
header("Cache-Control: post-check=0, pre-check=0", false);
header("Pragma: no-cache");

// Handle Preflight Request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// --- DATABASE CONNECTION (PDO) ---
try {
    $conn = new PDO("mysql:host=" . $host . ";dbname=" . $db_name, $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Connection failed: " . $e->getMessage()]);
    exit();
}

// --- HELPER FUNCTIONS ---
function getInput() {
    return json_decode(file_get_contents("php://input"), true);
}

// --- ROUTING ---
$method = $_SERVER['REQUEST_METHOD'];
$endpoint = isset($_GET['endpoint']) ? $_GET['endpoint'] : '';
$id = isset($_GET['id']) ? $_GET['id'] : '';

// --- ENDPOINTS ---

// 1. APPS
if ($endpoint === 'apps') {
    if ($method === 'GET') {
        $stmt = $conn->prepare("SELECT * FROM apps ORDER BY created_at DESC");
        $stmt->execute();
        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Map snake_case to camelCase
        $mapped = array_map(function($row) {
            return [
                'id' => $row['id'],
                'title' => $row['title'],
                'description' => $row['description'],
                'iconName' => $row['icon_name'],
                'iconBgColor' => $row['icon_bg_color'],
                'status' => $row['status'],
                'link' => $row['link'],
                'logoUrl' => $row['logo_url'],
                'createdAt' => $row['created_at']
            ];
        }, $results);
        
        echo json_encode($mapped);
    } 
    elseif ($method === 'POST') {
        $data = getInput();
        try {
            $sql = "INSERT INTO apps (title, description, icon_name, icon_bg_color, status, link, logo_url) VALUES (?, ?, ?, ?, ?, ?, ?)";
            $stmt = $conn->prepare($sql);
            $stmt->execute([
                $data['title'],
                $data['description'],
                $data['iconName'],
                $data['iconBgColor'],
                $data['status'],
                $data['link'],
                $data['logoUrl'] ?? null
            ]);
            echo json_encode(['id' => $conn->lastInsertId(), 'message' => 'App added']);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
        }
    }
    elseif ($method === 'PUT') {
        $data = getInput();
        if (!isset($data['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'ID required for update']);
            exit();
        }
        try {
            $sql = "UPDATE apps SET title=?, description=?, icon_name=?, icon_bg_color=?, status=?, link=?, logo_url=? WHERE id=?";
            $stmt = $conn->prepare($sql);
            $stmt->execute([
                $data['title'],
                $data['description'],
                $data['iconName'],
                $data['iconBgColor'],
                $data['status'],
                $data['link'],
                $data['logoUrl'] ?? null,
                $data['id']
            ]);
            echo json_encode(['message' => 'App updated successfully']);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
        }
    } 
    elseif ($method === 'DELETE') {
        $stmt = $conn->prepare("DELETE FROM apps WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['message' => 'App deleted']);
    }
}

// 2. MONEV QUESTIONS
elseif ($endpoint === 'monev_questions') {
    if ($method === 'GET') {
        $stmt = $conn->prepare("SELECT * FROM monev_questions");
        $stmt->execute();
        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
        // Decode JSON options
        foreach ($results as &$row) {
            if ($row['options']) $row['options'] = json_decode($row['options']);
        }
        echo json_encode($results);
    } 
    elseif ($method === 'POST') {
        $data = getInput();
        $options = isset($data['options']) ? json_encode($data['options']) : null;
        $stmt = $conn->prepare("INSERT INTO monev_questions (text, type, options) VALUES (?, ?, ?)");
        $stmt->execute([$data['text'], $data['type'], $options]);
        echo json_encode(['id' => $conn->lastInsertId()]);
    } 
    elseif ($method === 'DELETE') {
        $stmt = $conn->prepare("DELETE FROM monev_questions WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['message' => 'Deleted']);
    }
}

// 3. ALLOWED NIPS
elseif ($endpoint === 'allowed_nips') {
    if ($method === 'GET') {
        $stmt = $conn->prepare("SELECT * FROM allowed_nips ORDER BY name ASC");
        $stmt->execute();
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    } 
    elseif ($method === 'POST') {
        $data = getInput();
        if (isset($data['bulk']) && is_array($data['bulk'])) {
            // Bulk Insert
            $sql = "INSERT INTO allowed_nips (nip, name) VALUES (?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name)";
            $stmt = $conn->prepare($sql);
            foreach ($data['bulk'] as $item) {
                $stmt->execute([$item['nip'], $item['name']]);
            }
            echo json_encode(['message' => 'Bulk import success']);
        } else {
            // Single Insert
            $stmt = $conn->prepare("INSERT INTO allowed_nips (nip, name) VALUES (?, ?)");
            try {
                $stmt->execute([$data['nip'], $data['name']]);
                echo json_encode(['id' => $conn->lastInsertId()]);
            } catch (PDOException $e) {
                http_response_code(400); // Duplicate
                echo json_encode(['error' => 'NIP already exists']);
            }
        }
    } 
    elseif ($method === 'DELETE') {
        $stmt = $conn->prepare("DELETE FROM allowed_nips WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['message' => 'Deleted']);
    }
}

// 4. MONEV SUBMISSIONS
elseif ($endpoint === 'monev_submissions') {
    if ($method === 'GET') {
        $stmt = $conn->prepare("SELECT * FROM monev_submissions ORDER BY submission_date DESC");
        $stmt->execute();
        $submissions = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Fetch answers for all submissions
        $stmtAnswers = $conn->prepare("SELECT * FROM monev_answers");
        $stmtAnswers->execute();
        $allAnswers = $stmtAnswers->fetchAll(PDO::FETCH_ASSOC);

        // Map answers to submissions
        foreach ($submissions as &$sub) {
            // Map main fields if necessary (frontend uses 'date', DB uses 'submission_date')
            $sub['date'] = $sub['submission_date'];

            $sub['answers'] = array_values(array_filter($allAnswers, function($a) use ($sub) {
                return $a['submission_id'] == $sub['id'];
            }));
            // Map keys to match frontend types (question_id -> questionId)
            foreach($sub['answers'] as &$ans) {
                $ans['questionId'] = $ans['question_id'];
                $ans['questionText'] = $ans['question_text'];
            }
        }
        echo json_encode($submissions);
    } 
    elseif ($method === 'POST') {
        $data = getInput();
        $conn->beginTransaction();
        try {
            $stmt = $conn->prepare("INSERT INTO monev_submissions (name, nip, faculty, category, rating, feedback, submission_date) VALUES (?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $data['name'], 
                $data['nip'], 
                $data['faculty'], 
                $data['category'], 
                $data['rating'], 
                $data['feedback'], 
                $data['date']
            ]);
            $submissionId = $conn->lastInsertId();

            if (isset($data['answers']) && is_array($data['answers'])) {
                $stmtAns = $conn->prepare("INSERT INTO monev_answers (submission_id, question_id, question_text, answer) VALUES (?, ?, ?, ?)");
                foreach ($data['answers'] as $ans) {
                    $stmtAns->execute([
                        $submissionId,
                        $ans['questionId'],
                        $ans['questionText'],
                        $ans['answer']
                    ]);
                }
            }
            $conn->commit();
            echo json_encode(['id' => $submissionId]);
        } catch (Exception $e) {
            $conn->rollBack();
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
        }
    } 
    elseif ($method === 'DELETE') {
        $stmt = $conn->prepare("DELETE FROM monev_submissions WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['message' => 'Deleted']);
    }
}

// 5. LANDING SECTIONS
elseif ($endpoint === 'landing_sections') {
    if ($method === 'GET') {
        $stmt = $conn->prepare("SELECT * FROM landing_sections WHERE is_visible = 1 ORDER BY display_order ASC, created_at ASC");
        $stmt->execute();
        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Map snake_case to camelCase
        $mapped = array_map(function($row) {
            return [
                'id' => (int)$row['id'],
                'title' => $row['title'],
                'subtitle' => $row['subtitle'],
                'content' => $row['content'],
                'variant' => $row['variant'],
                'videoUrl' => $row['video_url'],
                'videoUrl2' => $row['video_url2'],
                'videoUrl3' => $row['video_url3'],
                'linkUrl' => $row['link_url'],
                'linkText' => $row['link_text'],
                'isVisible' => (bool)$row['is_visible'],
                'displayOrder' => (int)$row['display_order']
            ];
        }, $results);

        echo json_encode($mapped);
    } 
    elseif ($method === 'POST') {
        $data = getInput();
        try {
            $stmt = $conn->prepare("INSERT INTO landing_sections (title, subtitle, content, variant, video_url, video_url2, video_url3, link_url, link_text, is_visible) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $data['title'],
                $data['subtitle'] ?? null,
                $data['content'],
                $data['variant'],
                $data['videoUrl'] ?? null,
                $data['videoUrl2'] ?? null,
                $data['videoUrl3'] ?? null,
                $data['linkUrl'] ?? null,
                $data['linkText'] ?? null,
                1
            ]);
            echo json_encode(['id' => $conn->lastInsertId()]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Database error (Possible URL too long): ' . $e->getMessage()]);
        }
    }
    elseif ($method === 'PUT') {
        $data = getInput();
        if (!isset($data['id'])) {
            http_response_code(400);
            echo json_encode(['error' => 'ID required']);
            exit();
        }
        try {
            $sql = "UPDATE landing_sections SET title=?, subtitle=?, content=?, variant=?, video_url=?, video_url2=?, video_url3=?, link_url=?, link_text=?, is_visible=? WHERE id=?";
            $stmt = $conn->prepare($sql);
            $stmt->execute([
                $data['title'],
                $data['subtitle'] ?? null,
                $data['content'],
                $data['variant'],
                $data['videoUrl'] ?? null,
                $data['videoUrl2'] ?? null,
                $data['videoUrl3'] ?? null,
                $data['linkUrl'] ?? null,
                $data['linkText'] ?? null,
                1, // is_visible default true
                $data['id']
            ]);
            echo json_encode(['message' => 'Section updated']);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
        }
    } 
    elseif ($method === 'DELETE') {
        $stmt = $conn->prepare("DELETE FROM landing_sections WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['message' => 'Deleted']);
    }
}

// 6. HERO SLIDES
elseif ($endpoint === 'hero_slides') {
    if ($method === 'GET') {
        $stmt = $conn->prepare("SELECT id, image_url, title FROM hero_slides ORDER BY created_at DESC");
        $stmt->execute();
        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
        // Map Keys
        $mapped = [];
        foreach($results as $row) {
            $mapped[] = [
                'id' => (int)$row['id'],
                'imageUrl' => $row['image_url'],
                'title' => $row['title']
            ];
        }
        echo json_encode($mapped);
    } 
    elseif ($method === 'POST') {
        $data = getInput();
        try {
            $stmt = $conn->prepare("INSERT INTO hero_slides (image_url, title) VALUES (?, ?)");
            $stmt->execute([$data['imageUrl'], $data['title'] ?? '']);
            echo json_encode(['id' => $conn->lastInsertId()]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
        }
    } 
    elseif ($method === 'DELETE') {
        $stmt = $conn->prepare("DELETE FROM hero_slides WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['message' => 'Deleted']);
    }
}

// 7. GALLERY ITEMS
elseif ($endpoint === 'gallery_items') {
    if ($method === 'GET') {
        $stmt = $conn->prepare("SELECT id, image_url, caption FROM gallery_items ORDER BY created_at DESC");
        $stmt->execute();
        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
        // Map Keys
        $mapped = [];
        foreach($results as $row) {
            $mapped[] = [
                'id' => (int)$row['id'],
                'imageUrl' => $row['image_url'],
                'caption' => $row['caption']
            ];
        }
        echo json_encode($mapped);
    } 
    elseif ($method === 'POST') {
        $data = getInput();
        try {
            $stmt = $conn->prepare("INSERT INTO gallery_items (image_url, caption) VALUES (?, ?)");
            $stmt->execute([$data['imageUrl'], $data['caption'] ?? '']);
            echo json_encode(['id' => $conn->lastInsertId()]);
        } catch (PDOException $e) {
            http_response_code(500);
            echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
        }
    } 
    elseif ($method === 'DELETE') {
        $stmt = $conn->prepare("DELETE FROM gallery_items WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['message' => 'Deleted']);
    }
}

// DEFAULT RESPONSE IF NO ENDPOINT MATCHED
else {
    echo json_encode([
        "status" => "online",
        "message" => "Welcome to PKKII Web App API. Please specify an endpoint.",
        "available_endpoints" => [
            "apps", 
            "monev_questions", 
            "allowed_nips", 
            "monev_submissions", 
            "landing_sections", 
            "hero_slides", 
            "gallery_items"
        ]
    ]);
}
?>