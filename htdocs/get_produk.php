<?php
header("Content-Type: application/json; charset=UTF-8");
require_once "koneksi.php";

$sql = "SELECT * FROM produk";
$result = mysqli_query($conn, $sql);

if (!$result) {
    http_response_code(500);
    echo json_encode(["error" => "Query gagal dijalankan"]);
    exit;
}

$products = [];
while ($row = mysqli_fetch_assoc($result)) {
    $concernTags = array_values(array_filter(array_map("trim", explode(",", (string) $row["concern_tags"]))));
    $products[] = [
        "id" => (string) $row["id"],
        "sku" => (string) $row["sku"],
        "name" => (string) $row["name"],
        "size" => (string) $row["size"],
        "category" => (string) $row["category"],
        "concernTags" => $concernTags,
        "concernLabel" => (string) $row["concern_label"],
        "skinType" => (string) $row["skin_type"],
        "activeIngredients" => (string) $row["active_ingredients"],
        "price" => (int) $row["price"],
        "originalPrice" => $row["original_price"] !== null ? (int) $row["original_price"] : null,
        "discountPercent" => (int) $row["discount_percent"],
        "stock" => (int) $row["stock"],
        "bpomNo" => (string) $row["bpom_no"],
        "halalNo" => (string) $row["halal_no"],
        "rating" => (float) $row["rating"],
        "reviewsCount" => (int) $row["reviews_count"],
        "isFlashSale" => (bool) $row["is_flash_sale"],
        "flashStockLeft" => $row["flash_stock_left"] !== null ? (int) $row["flash_stock_left"] : null,
        "flashProgress" => $row["flash_progress"] !== null ? (int) $row["flash_progress"] : null,
        "amPm" => (string) $row["am_pm"],
        "pregnancySafe" => (bool) $row["pregnancy_safe"],
        "texture" => (string) $row["texture"],
        "image" => (string) ($row["image"] ?? ""),
        "benefitSummary" => (string) ($row["benefit_summary"] ?? ""),
        "clinicalRationale" => (string) ($row["clinical_rationale"] ?? ""),
        "usageGuide" => (string) ($row["usage_guide"] ?? ""),
    ];
}

echo json_encode($products);
?>