<?php
// Дозволяємо CORS (аналог cors())
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET,POST,PUT,DELETE,OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
try {
    $pdo = new PDO("mysql:host=localhost;dbname=lab_4_pvi;charset=utf8", "root", "");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode(["Castomerror" => $e->getMessage()]);
    exit;
}
function normalizeName($str) {
    // прибирає пробіли з країв
    $str = trim($str);

    // кілька пробілів → 1
    $str = preg_replace('/\s+/', ' ', $str);

    // кілька дефісів → 1
    $str = preg_replace('/-+/', '-', $str);

    // прибирає пробіли навколо дефісу
    $str = preg_replace('/\s*-\s*/', '-', $str);

    // прибирає пробіли навколо апострофа
    $str = preg_replace("/\s*'\s*/", "'", $str);

    // кілька апострофів → 1
    $str = preg_replace("/'+/", "'", $str);

    // все в нижній регістр (UTF-8!)
    $str = strtolower($str);

    // велика літера після початку, пробілу або дефісу
    $str = preg_replace_callback(
        '/(^|\s|-)\S/u',
        function ($matches) {
            return strtoupper($matches[0]);
        },
        $str
    );

    return $str;
}
function isValidName($str) {
    $regex = "/^[A-Za-zА-ЯІЇЄҐа-яіїєґ]+([ \-'][A-Za-zА-ЯІЇЄҐа-яіїєґ]+)*$/u";
    return preg_match($regex, $str) === 1;
}
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}
// Перевірка методу


if ($_SERVER['REQUEST_METHOD'] === 'GET') {

    $stmt = $pdo->query("SELECT * FROM students ORDER BY id DESC");
    $data = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        "status" => "ok",
        "data" => $data
    ]);
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {

    $data = json_decode(file_get_contents("php://input"), true);

    if (!isset($data['id'])) {
        echo json_encode(["error" => "ID required"]);
        exit;
    }

 $stmt = $pdo->prepare(
    "UPDATE students SET name=?, surname=?, student_group=?, gender=?, birthday=? WHERE id=?"
);

$stmt->execute([
    normalizeName($data['name']),
    normalizeName($data['surname']),
    $data['group'], 
    $data['gender'],
    $data['birthday'], 
    $data['id']
    
]);

    echo json_encode(["status" => "updated"]);
}



if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    error_reporting(E_ALL);
    ini_set('display_errors', 1);

    $input = file_get_contents("php://input");
    $data = json_decode($input, true);

    if (!$data) {
        http_response_code(400);
        echo json_encode(["error" => "Invalid JSON"]);
        exit;
    }

    // ================= ВАЛІДАЦІЯ =================
    $errors = [];

    if (empty($data['name'])) {
        $errors['name'] = "Name is required";
    }

    if (empty($data['surname'])) {
        $errors['surname'] = "Surname is required";
    }

    if (empty($data['group'])) {
        $errors['group'] = "Group is required";
    }

    if (empty($data['gender'])) {
        $errors['gender'] = "Gender is required";
    }
    if (!isset($data['birthday'])) {
    $data['birthday'] = ''; 
    }
    if (!empty($errors)) {
        http_response_code(422);
        echo json_encode([
            "status" => "validation_error",
            "errors" => $errors
        ]);
        exit;
    }
      // ================= НОРМАЛІЗАЦІЯ =================
    $name = normalizeName($data['name']);
    $surname = normalizeName($data['surname']);

    if (!isValidName($name)) {
        http_response_code(422);
        echo json_encode([
            "error" => "Invalid name format"
        ]);
        exit;
    }

    if (!isValidName($surname)) {
        http_response_code(422);
        echo json_encode([
            "error" => "Invalid surname format"
        ]);
        exit;
    }

    $data['name'] = $name;
    $data['surname'] = $surname;

    // ================= ЗБЕРЕЖЕННЯ =================
     $stmt = $pdo->prepare(
        "INSERT INTO students (name, surname, student_group, gender,birthday) VALUES (?, ?, ?, ?,?)"
    );

    $stmt->execute([
        $name,
        $surname,
        $data['group'],
        $data['gender'],
        $data['birthday']
    ]);

    echo json_encode([
        "status" => "ok",
        "id" => $pdo->lastInsertId()
    ]);
    


   

 
}
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {

    $data = json_decode(file_get_contents("php://input"), true);

    if (!isset($data['id'])) {
        echo json_encode(["error" => "ID required"]);
        exit;
    }

    $stmt = $pdo->prepare("DELETE FROM students WHERE id=?");
    $stmt->execute([$data['id']]);

    echo json_encode(["status" => "deleted"]);
}
