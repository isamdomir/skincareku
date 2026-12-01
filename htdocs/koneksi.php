<?php
$host = "sql212.infinityfree.com";
$user = "if0_43524662";
$pass = "e2B0EUOXwPf";
$db   = "if0_43524662_skincareku";

$conn = mysqli_connect($host, $user, $pass, $db);

if (!$conn) {
    die("Koneksi gagal: " . mysqli_connect_error());
}

?>