<?php
header("Content-Type: application/json");

$apiKey = "AIzaSyCOXN4LzHXVzKDh_i7MHRMkTy4TOVkLlgg";

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data["message"])) {
    echo json_encode(["reply" => "No message received"]);
    exit;
}

$userMessage = $data["message"];

$url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" . $apiKey;

$postData = [
    "contents" => [
        [
            "parts" => [
                ["text" => $userMessage]
            ]
        ]
    ]
];

$ch = curl_init($url);

curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    "Content-Type: application/json"
]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($postData));

$response = curl_exec($ch);

if (curl_errno($ch)) {
    echo json_encode([
        "reply" => "cURL Error: " . curl_error($ch)
    ]);
    exit;
}

curl_close($ch);

$result = json_decode($response, true);

if (isset($result["candidates"][0]["content"]["parts"][0]["text"])) {
    echo json_encode([
        "reply" => $result["candidates"][0]["content"]["parts"][0]["text"]
    ]);
} else {
    echo json_encode([
        "reply" => "Gemini Error: " . $response
    ]);
}
?>