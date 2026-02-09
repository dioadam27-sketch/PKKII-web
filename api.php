<?php
/**
 * API Backend for PKKII Web App
 * Ensure db_config.php exists in the same directory.
 * 
 * UPDATES:
 * - Added error logging to server logs.
 * - Added input validation.
 * - Standardized JSON error responses.
 */

// --- CONFIGURATION & ERROR HANDLING ---
ini_set('display_errors', 0); // Do not echo PHP errors to output (breaks JSON)
ini_set('log_errors', 1);     // Log errors to server error log
error_reporting(E_ALL);       // Report all errors

require_once 'db_config.php';

// --- CORS HEADERS & CACHE CONTROL ---
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, PUT, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

header("Cache-Control: no-store, no-cache, must-revalidate, max-age=0");
header("Cache-Control: post-check=0, pre-check=0", false);
header("Pragma: no-cache");

// Handle Preflight Request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// --- HELPER FUNCTIONS ---

/**
 * Log error to server log and terminate with JSON error
 */
function sendError($userMessage, $code = 500, $internalDetails = null) {
    $logMsg = "[API Error $code] " . $userMessage;
    if ($internalDetails) {
        $logMsg .= " | Details: " . $internalDetails;
    }
    error_log($logMsg);

    http_response_code($code);
    echo json_encode(["error" => $userMessage]);
    exit();
}

/**
 * Send JSON success response
 */
function sendJson($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data);
    exit();
}

/**
 * Get and validate JSON input
 */
function getInput() {
    $raw = file_get_contents("php://input");
    $data = json_decode($raw, true);
    
    if (json_last_error() !== JSON_ERROR_NONE && !empty($raw)) {
        sendError("Invalid JSON format in request body", 400, json_last_error_msg());
    }
    return $data;
}

// --- DATABASE CONNECTION (PDO) ---
try {
    $conn = new PDO("mysql:host=" . $host . ";dbname=" . $db_name, $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $e) {
    sendError("Database connection failed", 500, $e->getMessage());
}

// --- ROUTING ---
$method = $_SERVER['REQUEST_METHOD'];
$endpoint = isset($_GET['endpoint']) ? $_GET['endpoint'] : '';
$id = isset($_GET['id']) ? $_GET['id'] : '';

// --- ENDPOINTS ---

// 1. APPS
if ($endpoint === 'apps') {
    if ($method === 'GET') {
        try {
            $stmt = $conn->prepare("SELECT * FROM apps ORDER BY created_at DESC");
            $stmt->execute();
            $results = $stmt->fetchAll();
            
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
            
            sendJson($mapped);
        } catch (PDOException $e) {
            sendError("Failed to fetch apps", 500, $e->getMessage());
        }
    } 
    elseif ($method === 'POST') {
        $data = getInput();
        if (empty($data['title']) || empty($data['iconName'])) {
            sendError("Title and Icon Name are required", 400);
        }

        try {
            $sql = "INSERT INTO apps (title, description, icon_name, icon_bg_color, status, link, logo_url) VALUES (?, ?, ?, ?, ?, ?, ?)";
            $stmt = $conn->prepare($sql);
            $stmt->execute([
                $data['title'],
                $data['description'] ?? '',
                $data['iconName'],
                $data['iconBgColor'] ?? 'bg-blue-500',
                $data['status'] ?? 'ACTIVE',
                $data['link'] ?? '#',
                $data['logoUrl'] ?? null
            ]);
            sendJson(['id' => $conn->lastInsertId(), 'message' => 'App added'], 201);
        } catch (PDOException $e) {
            sendError("Failed to create app", 500, $e->getMessage());
        }
    }
    elseif ($method === 'PUT') {
        $data = getInput();
        if (empty($data['id'])) {
            sendError("ID is required for update", 400);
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
            sendJson(['message' => 'App updated successfully']);
        } catch (PDOException $e) {
            sendError("Failed to update app", 500, $e->getMessage());
        }
    } 
    elseif ($method === 'DELETE') {
        if (empty($id)) sendError("ID missing for delete", 400);
        try {
            $stmt = $conn->prepare("DELETE FROM apps WHERE id = ?");
            $stmt->execute([$id]);
            sendJson(['message' => 'App deleted']);
        } catch (PDOException $e) {
            sendError("Failed to delete app", 500, $e->getMessage());
        }
    }
}

// 2. MONEV QUESTIONS
elseif ($endpoint === 'monev_questions') {
    if ($method === 'GET') {
        try {
            $stmt = $conn->prepare("SELECT * FROM monev_questions");
            $stmt->execute();
            $results = $stmt->fetchAll();
            foreach ($results as &$row) {
                if ($row['options']) $row['options'] = json_decode($row['options']);
            }
            sendJson($results);
        } catch (PDOException $e) {
            sendError("Fetch questions failed", 500, $e->getMessage());
        }
    } 
    elseif ($method === 'POST') {
        $data = getInput();
        if (empty($data['text']) || empty($data['type'])) {
            sendError("Question text and type are required", 400);
        }
        
        try {
            $options = isset($data['options']) ? json_encode($data['options']) : null;
            $stmt = $conn->prepare("INSERT INTO monev_questions (text, type, options) VALUES (?, ?, ?)");
            $stmt->execute([$data['text'], $data['type'], $options]);
            sendJson(['id' => $conn->lastInsertId()], 201);
        } catch (PDOException $e) {
            sendError("Create question failed", 500, $e->getMessage());
        }
    } 
    elseif ($method === 'DELETE') {
        if (empty($id)) sendError("ID missing", 400);
        try {
            $stmt = $conn->prepare("DELETE FROM monev_questions WHERE id = ?");
            $stmt->execute([$id]);
            sendJson(['message' => 'Deleted']);
        } catch (PDOException $e) {
            sendError("Delete question failed", 500, $e->getMessage());
        }
    }
}

// 3. ALLOWED NIPS
elseif ($endpoint === 'allowed_nips') {
    if ($method === 'GET') {
        try {
            $stmt = $conn->prepare("SELECT * FROM allowed_nips ORDER BY name ASC");
            $stmt->execute();
            $results = $stmt->fetchAll();
            $mapped = array_map(function($row) {
                return [
                    'id' => $row['id'],
                    'nip' => $row['nip'],
                    'name' => $row['name'],
                    'is_active' => (bool)$row['is_active']
                ];
            }, $results);
            sendJson($mapped);
        } catch (PDOException $e) {
            sendError("Fetch NIPs failed", 500, $e->getMessage());
        }
    } 
    elseif ($method === 'POST') {
        $data = getInput();
        
        // Bulk Insert
        if (isset($data['bulk']) && is_array($data['bulk'])) {
            try {
                $sql = "INSERT INTO allowed_nips (nip, name, is_active) VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE name = VALUES(name)";
                $stmt = $conn->prepare($sql);
                $conn->beginTransaction();
                foreach ($data['bulk'] as $item) {
                    if(!empty($item['nip']) && !empty($item['name'])) {
                        $stmt->execute([$item['nip'], $item['name']]);
                    }
                }
                $conn->commit();
                sendJson(['message' => 'Bulk import success'], 201);
            } catch (PDOException $e) {
                $conn->rollBack();
                sendError("Bulk import failed", 500, $e->getMessage());
            }
        } 
        // Single Insert
        else {
            if (empty($data['nip']) || empty($data['name'])) {
                sendError("NIP and Name are required", 400);
            }
            
            try {
                $stmt = $conn->prepare("INSERT INTO allowed_nips (nip, name, is_active) VALUES (?, ?, 1)");
                $stmt->execute([$data['nip'], $data['name']]);
                sendJson(['id' => $conn->lastInsertId()], 201);
            } catch (PDOException $e) {
                if ($e->getCode() == '23000') { // Integrity constraint violation (Duplicate)
                    sendError("NIP already exists", 409, $e->getMessage());
                } else {
                    sendError("Add NIP failed", 500, $e->getMessage());
                }
            }
        }
    }
    elseif ($method === 'PUT') {
        $data = getInput();
        // Update Status Only (Toggle)
        if (isset($data['id']) && isset($data['is_active'])) {
            try {
                $stmt = $conn->prepare("UPDATE allowed_nips SET is_active = ? WHERE id = ?");
                $stmt->execute([$data['is_active'] ? 1 : 0, $data['id']]);
                sendJson(['message' => 'Status updated']);
            } catch (PDOException $e) {
                sendError("Update NIP status failed", 500, $e->getMessage());
            }
        } else {
             sendError("Invalid data for update", 400);
        }
    } 
    elseif ($method === 'DELETE') {
        if (empty($id)) sendError("ID missing", 400);
        try {
            $stmt = $conn->prepare("DELETE FROM allowed_nips WHERE id = ?");
            $stmt->execute([$id]);
            sendJson(['message' => 'Deleted']);
        } catch (PDOException $e) {
            sendError("Delete NIP failed", 500, $e->getMessage());
        }
    }
}

// 4. MONEV SUBMISSIONS
elseif ($endpoint === 'monev_submissions') {
    if ($method === 'GET') {
        try {
            $stmt = $conn->prepare("SELECT * FROM monev_submissions ORDER BY submission_date DESC");
            $stmt->execute();
            $submissions = $stmt->fetchAll();

            $stmtAnswers = $conn->prepare("SELECT * FROM monev_answers");
            $stmtAnswers->execute();
            $allAnswers = $stmtAnswers->fetchAll();

            foreach ($submissions as &$sub) {
                $sub['date'] = $sub['submission_date'];
                $sub['answers'] = array_values(array_filter($allAnswers, function($a) use ($sub) {
                    return $a['submission_id'] == $sub['id'];
                }));
                foreach($sub['answers'] as &$ans) {
                    $ans['questionId'] = $ans['question_id'];
                    $ans['questionText'] = $ans['question_text'];
                }
            }
            sendJson($submissions);
        } catch (PDOException $e) {
            sendError("Fetch submissions failed", 500, $e->getMessage());
        }
    } 
    elseif ($method === 'POST') {
        $data = getInput();
        if (empty($data['name']) || empty($data['nip']) || empty($data['faculty'])) {
            sendError("Incomplete submission data", 400);
        }

        try {
            $conn->beginTransaction();
            $stmt = $conn->prepare("INSERT INTO monev_submissions (name, nip, faculty, category, rating, feedback, submission_date) VALUES (?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $data['name'], 
                $data['nip'], 
                $data['faculty'], 
                $data['category'] ?? 'Umum', 
                $data['rating'] ?? 0, 
                $data['feedback'] ?? '', 
                $data['date'] ?? date('Y-m-d H:i:s')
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
            sendJson(['id' => $submissionId], 201);
        } catch (Exception $e) {
            $conn->rollBack();
            sendError("Submission failed", 500, $e->getMessage());
        }
    } 
    elseif ($method === 'DELETE') {
        if (empty($id)) sendError("ID missing", 400);
        try {
            $stmt = $conn->prepare("DELETE FROM monev_submissions WHERE id = ?");
            $stmt->execute([$id]);
            sendJson(['message' => 'Deleted']);
        } catch (PDOException $e) {
            sendError("Delete submission failed", 500, $e->getMessage());
        }
    }
}

// 5. LANDING SECTIONS
elseif ($endpoint === 'landing_sections') {
    if ($method === 'GET') {
        try {
            $stmt = $conn->prepare("SELECT * FROM landing_sections WHERE is_visible = 1 ORDER BY display_order ASC, created_at ASC");
            $stmt->execute();
            $results = $stmt->fetchAll();
            
            $mapped = array_map(function($row) {
                return [
                    'id' => (int)$row['id'],
                    'title' => $row['title'],
                    'subtitle' => $row['subtitle'],
                    'content' => $row['content'],
                    'title_en' => isset($row['title_en']) ? $row['title_en'] : null,
                    'subtitle_en' => isset($row['subtitle_en']) ? $row['subtitle_en'] : null,
                    'content_en' => isset($row['content_en']) ? $row['content_en'] : null,
                    'linkText_en' => isset($row['link_text_en']) ? $row['link_text_en'] : null,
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

            sendJson($mapped);
        } catch (PDOException $e) {
            sendError("Fetch sections failed", 500, $e->getMessage());
        }
    } 
    elseif ($method === 'POST') {
        $data = getInput();
        if (empty($data['title']) || empty($data['content'])) {
            sendError("Title and Content required", 400);
        }

        try {
            $sql = "INSERT INTO landing_sections (
                title, subtitle, content, 
                title_en, subtitle_en, content_en, link_text_en,
                variant, video_url, video_url2, video_url3, link_url, link_text, is_visible
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
            
            $stmt = $conn->prepare($sql);
            $stmt->execute([
                $data['title'],
                $data['subtitle'] ?? null,
                $data['content'],
                $data['title_en'] ?? null,
                $data['subtitle_en'] ?? null,
                $data['content_en'] ?? null,
                $data['linkText_en'] ?? null,
                $data['variant'] ?? 'default',
                $data['videoUrl'] ?? null,
                $data['videoUrl2'] ?? null,
                $data['videoUrl3'] ?? null,
                $data['linkUrl'] ?? null,
                $data['linkText'] ?? null,
                1
            ]);
            sendJson(['id' => $conn->lastInsertId()], 201);
        } catch (PDOException $e) {
            sendError("Add section failed", 500, $e->getMessage());
        }
    }
    elseif ($method === 'PUT') {
        $data = getInput();
        if (empty($data['id'])) sendError("ID required", 400);

        try {
            $sql = "UPDATE landing_sections SET 
                title=?, subtitle=?, content=?, 
                title_en=?, subtitle_en=?, content_en=?, link_text_en=?,
                variant=?, video_url=?, video_url2=?, video_url3=?, link_url=?, link_text=?, is_visible=? 
                WHERE id=?";
            $stmt = $conn->prepare($sql);
            $stmt->execute([
                $data['title'],
                $data['subtitle'] ?? null,
                $data['content'],
                $data['title_en'] ?? null,
                $data['subtitle_en'] ?? null,
                $data['content_en'] ?? null,
                $data['linkText_en'] ?? null,
                $data['variant'],
                $data['videoUrl'] ?? null,
                $data['videoUrl2'] ?? null,
                $data['videoUrl3'] ?? null,
                $data['linkUrl'] ?? null,
                $data['linkText'] ?? null,
                1,
                $data['id']
            ]);
            sendJson(['message' => 'Section updated']);
        } catch (PDOException $e) {
            sendError("Update section failed", 500, $e->getMessage());
        }
    } 
    elseif ($method === 'DELETE') {
        if (empty($id)) sendError("ID missing", 400);
        try {
            $stmt = $conn->prepare("DELETE FROM landing_sections WHERE id = ?");
            $stmt->execute([$id]);
            sendJson(['message' => 'Deleted']);
        } catch (PDOException $e) {
            sendError("Delete section failed", 500, $e->getMessage());
        }
    }
}

// 6. HERO SLIDES
elseif ($endpoint === 'hero_slides') {
    if ($method === 'GET') {
        try {
            $stmt = $conn->prepare("SELECT id, image_url, title FROM hero_slides ORDER BY created_at DESC");
            $stmt->execute();
            $results = $stmt->fetchAll();
            $mapped = [];
            foreach($results as $row) {
                $mapped[] = [
                    'id' => (int)$row['id'],
                    'imageUrl' => $row['image_url'],
                    'title' => $row['title']
                ];
            }
            sendJson($mapped);
        } catch (PDOException $e) {
            sendError("Fetch slides failed", 500, $e->getMessage());
        }
    } 
    elseif ($method === 'POST') {
        $data = getInput();
        if (empty($data['imageUrl'])) sendError("Image URL required", 400);
        try {
            $stmt = $conn->prepare("INSERT INTO hero_slides (image_url, title) VALUES (?, ?)");
            $stmt->execute([$data['imageUrl'], $data['title'] ?? '']);
            sendJson(['id' => $conn->lastInsertId()], 201);
        } catch (PDOException $e) {
            sendError("Add slide failed", 500, $e->getMessage());
        }
    } 
    elseif ($method === 'DELETE') {
        if (empty($id)) sendError("ID missing", 400);
        try {
            $stmt = $conn->prepare("DELETE FROM hero_slides WHERE id = ?");
            $stmt->execute([$id]);
            sendJson(['message' => 'Deleted']);
        } catch (PDOException $e) {
            sendError("Delete slide failed", 500, $e->getMessage());
        }
    }
}

// 7. GALLERY ITEMS
elseif ($endpoint === 'gallery_items') {
    if ($method === 'GET') {
        try {
            $stmt = $conn->prepare("SELECT id, image_url, caption FROM gallery_items ORDER BY created_at DESC");
            $stmt->execute();
            $results = $stmt->fetchAll();
            $mapped = [];
            foreach($results as $row) {
                $mapped[] = [
                    'id' => (int)$row['id'],
                    'imageUrl' => $row['image_url'],
                    'caption' => $row['caption']
                ];
            }
            sendJson($mapped);
        } catch (PDOException $e) {
            sendError("Fetch gallery failed", 500, $e->getMessage());
        }
    } 
    elseif ($method === 'POST') {
        $data = getInput();
        if (empty($data['imageUrl'])) sendError("Image URL required", 400);
        try {
            $stmt = $conn->prepare("INSERT INTO gallery_items (image_url, caption) VALUES (?, ?)");
            $stmt->execute([$data['imageUrl'], $data['caption'] ?? '']);
            sendJson(['id' => $conn->lastInsertId()], 201);
        } catch (PDOException $e) {
            sendError("Add gallery item failed", 500, $e->getMessage());
        }
    } 
    elseif ($method === 'DELETE') {
        if (empty($id)) sendError("ID missing", 400);
        try {
            $stmt = $conn->prepare("DELETE FROM gallery_items WHERE id = ?");
            $stmt->execute([$id]);
            sendJson(['message' => 'Deleted']);
        } catch (PDOException $e) {
            sendError("Delete gallery item failed", 500, $e->getMessage());
        }
    }
}

// 8. DASHBOARD CHARTS (VISUALIZATIONS)
elseif ($endpoint === 'dashboard_charts') {
    if ($method === 'GET') {
        try {
            $stmt = $conn->prepare("SELECT * FROM dashboard_charts ORDER BY created_at ASC");
            $stmt->execute();
            $results = $stmt->fetchAll();
            $mapped = array_map(function($row) {
                return [
                    'id' => (string)$row['id'],
                    'title' => $row['title'],
                    'chartType' => $row['chart_type'],
                    'dataSource' => $row['data_source'],
                    'questionId' => $row['question_id'] ? (string)$row['question_id'] : undefined
                ];
            }, $results);
            sendJson($mapped);
        } catch (PDOException $e) {
            sendError("Fetch charts failed", 500, $e->getMessage());
        }
    } 
    elseif ($method === 'POST') {
        $data = getInput();
        if (empty($data['title']) || empty($data['chartType']) || empty($data['dataSource'])) {
            sendError("Missing required chart fields", 400);
        }
        try {
            $stmt = $conn->prepare("INSERT INTO dashboard_charts (title, chart_type, data_source, question_id) VALUES (?, ?, ?, ?)");
            $stmt->execute([
                $data['title'],
                $data['chartType'],
                $data['dataSource'],
                $data['questionId'] ?? null
            ]);
            sendJson(['id' => $conn->lastInsertId()], 201);
        } catch (PDOException $e) {
            sendError("Add chart failed", 500, $e->getMessage());
        }
    } 
    elseif ($method === 'DELETE') {
        if (empty($id)) sendError("ID missing", 400);
        try {
            $stmt = $conn->prepare("DELETE FROM dashboard_charts WHERE id = ?");
            $stmt->execute([$id]);
            sendJson(['message' => 'Deleted']);
        } catch (PDOException $e) {
            sendError("Delete chart failed", 500, $e->getMessage());
        }
    }
}

// DEFAULT RESPONSE IF NO ENDPOINT MATCHED
else {
    sendJson([
        "status" => "online",
        "message" => "Welcome to PKKII Web App API. Please specify a valid endpoint.",
        "endpoints" => ["apps", "monev_questions", "allowed_nips", "monev_submissions", "landing_sections", "hero_slides", "gallery_items", "dashboard_charts"]
    ], 404);
}
?>