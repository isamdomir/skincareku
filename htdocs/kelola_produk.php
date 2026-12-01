<?php
header("Content-Type: application/json; charset=UTF-8");
require_once "koneksi.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["ok" => false, "message" => "Metode tidak diizinkan."]);
    exit;
}

$raw = file_get_contents("php://input");
$input = json_decode($raw, true);

if (!is_array($input) || empty($input["action"])) {
    http_response_code(400);
    echo json_encode(["ok" => false, "message" => "Permintaan tidak valid."]);
    exit;
}

$action = $input["action"];

if ($action === "update_stock_price") {
    $id = mysqli_real_escape_string($conn, (string) ($input["id"] ?? ""));
    $price = max(1000, (int) ($input["price"] ?? 0));
    $stock = max(0, (int) ($input["stock"] ?? 0));

    $ok = mysqli_query(
        $conn,
        "UPDATE produk SET price = $price, stock = $stock WHERE id = '$id'"
    );

    echo json_encode([
        "ok" => (bool) $ok,
        "message" => $ok ? "Harga dan stok tersimpan di database." : "Gagal memperbarui produk.",
    ]);
    exit;
}

if ($action === "add_product") {
    $p = $input["product"] ?? [];
    $id = mysqli_real_escape_string($conn, (string) ($p["id"] ?? ("prod-" . time())));
    $sku = mysqli_real_escape_string($conn, (string) ($p["sku"] ?? "SKC-NEW-01"));
    $name = mysqli_real_escape_string($conn, (string) ($p["name"] ?? ""));
    $size = mysqli_real_escape_string($conn, (string) ($p["size"] ?? "30ml"));
    $category = mysqli_real_escape_string($conn, (string) ($p["category"] ?? "serum"));
    $concernTags = mysqli_real_escape_string(
        $conn,
        is_array($p["concernTags"] ?? null) ? implode(",", $p["concernTags"]) : (string) ($p["concernTag"] ?? "kusam")
    );
    $concernLabel = mysqli_real_escape_string($conn, (string) ($p["concernLabel"] ?? "Perawatan Harian"));
    $skinType = mysqli_real_escape_string($conn, (string) ($p["skinType"] ?? "Semua Jenis Kulit"));
    $activeIngredients = mysqli_real_escape_string($conn, (string) ($p["activeIngredients"] ?? "Botanical Complex + Niacinamide"));
    $price = max(1000, (int) ($p["price"] ?? 99000));
    $stock = max(0, (int) ($p["stock"] ?? 10));
    $bpomNo = mysqli_real_escape_string($conn, (string) ($p["bpomNo"] ?? "BPOM NA18260100112"));
    $halalNo = mysqli_real_escape_string($conn, (string) ($p["halalNo"] ?? "Halal MUI Tersertifikasi"));
    $amPm = mysqli_real_escape_string($conn, (string) ($p["amPm"] ?? "Pagi & Malam"));
    $texture = mysqli_real_escape_string($conn, (string) ($p["texture"] ?? "watery_gel"));
    $benefitSummary = mysqli_real_escape_string($conn, (string) ($p["benefitSummary"] ?? ""));
    $clinicalRationale = mysqli_real_escape_string($conn, (string) ($p["clinicalRationale"] ?? ""));
    $usageGuide = mysqli_real_escape_string($conn, (string) ($p["usageGuide"] ?? ""));

    $sql = "INSERT INTO produk (
        id, sku, name, size, category, concern_tags, concern_label, skin_type,
        active_ingredients, price, original_price, discount_percent, stock,
        bpom_no, halal_no, rating, reviews_count, is_flash_sale,
        am_pm, pregnancy_safe, texture, image,
        benefit_summary, clinical_rationale, usage_guide
    ) VALUES (
        '$id', '$sku', '$name', '$size', '$category', '$concernTags', '$concernLabel', '$skinType',
        '$activeIngredients', $price, NULL, 0, $stock,
        '$bpomNo', '$halalNo', 4.9, 1, 0,
        '$amPm', 1, '$texture', '',
        '$benefitSummary', '$clinicalRationale', '$usageGuide'
    )";

    $ok = mysqli_query($conn, $sql);
    echo json_encode([
        "ok" => (bool) $ok,
        "message" => $ok ? "Produk baru tersimpan di database." : "Gagal menambah produk ke database.",
    ]);
    exit;
}

echo json_encode(["ok" => false, "message" => "Aksi tidak dikenal."]);
?>