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

if (!is_array($input) || empty($input["items"]) || !is_array($input["items"])) {
    http_response_code(400);
    echo json_encode(["ok" => false, "message" => "Data pesanan tidak valid."]);
    exit;
}

$orderId = mysqli_real_escape_string($conn, (string) ($input["id"] ?? ""));
$createdAt = mysqli_real_escape_string($conn, (string) ($input["createdAt"] ?? ""));
$customerName = mysqli_real_escape_string($conn, (string) ($input["customerName"] ?? ""));
$phone = mysqli_real_escape_string($conn, (string) ($input["phone"] ?? ""));
$email = mysqli_real_escape_string($conn, (string) ($input["email"] ?? "-"));
$address = mysqli_real_escape_string($conn, (string) ($input["address"] ?? ""));
$courier = mysqli_real_escape_string($conn, (string) ($input["courier"] ?? ""));
$paymentMethod = mysqli_real_escape_string($conn, (string) ($input["paymentMethod"] ?? ""));
$promoCode = mysqli_real_escape_string($conn, (string) ($input["promoCode"] ?? ""));
$subtotal = (int) ($input["subtotal"] ?? 0);
$discount = (int) ($input["discount"] ?? 0);
$shippingFee = (int) ($input["shippingFee"] ?? 0);
$total = (int) ($input["total"] ?? 0);
$status = mysqli_real_escape_string($conn, (string) ($input["status"] ?? "Perlu Dikirim"));
$itemsJson = mysqli_real_escape_string($conn, json_encode($input["items"], JSON_UNESCAPED_UNICODE));

$sql = "INSERT INTO pesanan (
    id, created_at, customer_name, phone, email, address,
    courier, payment_method, promo_code, subtotal, discount,
    shipping_fee, total, status, items_json
) VALUES (
    '$orderId', '$createdAt', '$customerName', '$phone', '$email', '$address',
    '$courier', '$paymentMethod', '$promoCode', $subtotal, $discount,
    $shippingFee, $total, '$status', '$itemsJson'
)";

if (!mysqli_query($conn, $sql)) {
    http_response_code(500);
    echo json_encode(["ok" => false, "message" => "Gagal menyimpan pesanan ke database."]);
    exit;
}

foreach ($input["items"] as $item) {
    $prodId = mysqli_real_escape_string($conn, (string) ($item["id"] ?? ""));
    $qty = max(0, (int) ($item["qty"] ?? 0));
    if ($prodId !== "" && $qty > 0) {
        mysqli_query(
            $conn,
            "UPDATE produk SET stock = GREATEST(0, stock - $qty) WHERE id = '$prodId'"
        );
    }
}

echo json_encode(["ok" => true, "message" => "Pesanan berhasil disimpan ke database."]);
?>