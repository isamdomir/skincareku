<?php
header("Content-Type: application/json; charset=UTF-8");
require_once "koneksi.php";

$sql = "SELECT * FROM pesanan ORDER BY created_at DESC, id DESC";
$result = mysqli_query($conn, $sql);

if (!$result) {
    http_response_code(500);
    echo json_encode(["ok" => false, "message" => "Gagal mengambil data pesanan."]);
    exit;
}

$orders = [];
while ($row = mysqli_fetch_assoc($result)) {
    $decodedItems = json_decode((string) ($row["items_json"] ?? "[]"), true);
    if (!is_array($decodedItems)) {
        $decodedItems = [];
    }

    $orders[] = [
        "id" => (string) $row["id"],
        "createdAt" => (string) $row["created_at"],
        "customerName" => (string) $row["customer_name"],
        "phone" => (string) $row["phone"],
        "email" => (string) $row["email"],
        "address" => (string) $row["address"],
        "courier" => (string) $row["courier"],
        "paymentMethod" => (string) $row["payment_method"],
        "promoCode" => (string) ($row["promo_code"] ?? ""),
        "subtotal" => (int) $row["subtotal"],
        "discount" => (int) $row["discount"],
        "shippingFee" => (int) $row["shipping_fee"],
        "total" => (int) $row["total"],
        "status" => (string) $row["status"],
        "items" => $decodedItems,
    ];
}

echo json_encode($orders);
?>