<?php
// Prima odgovore iz upitnika za roditelje (src/components/ParentSurvey.tsx)
// i salje ih e-mailom. Radi na hostingu sa PHP-om (Yunet); lokalno i na
// Netlify-u se ne izvrsava.
//
// Ocekuje JSON: { "odgovori": [ { "pitanje": "...", "odgovor": "..." }, ... ] }

const TO = 'office@vrticmazza.rs';
// Adresa posiljaoca mora biti sa domena vrticmazza.rs, inace mejl zavrsi u spamu.
const FROM = 'info@vrticmazza.rs';
const SUBJECT = 'Upitnik za roditelje - novi odgovor';
const MAX_ANSWERS = 60;
const MAX_LENGTH = 4000;

date_default_timezone_set('Europe/Belgrade');
header('Content-Type: application/json; charset=utf-8');

function reply(int $status, bool $ok): void
{
    http_response_code($status);
    echo json_encode(['ok' => $ok]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    reply(405, false);
}

$data = json_decode((string) file_get_contents('php://input', false, null, 0, 200000), true);
$answers = is_array($data) && isset($data['odgovori']) && is_array($data['odgovori']) ? $data['odgovori'] : null;
if (!$answers || count($answers) > MAX_ANSWERS) {
    reply(400, false);
}

$clean = function ($value): string {
    $text = is_string($value) ? trim($value) : '';
    return mb_substr($text, 0, MAX_LENGTH, 'UTF-8');
};

$lines = [];
foreach ($answers as $item) {
    if (!is_array($item)) {
        reply(400, false);
    }
    $question = $clean($item['pitanje'] ?? '');
    $answer = $clean($item['odgovor'] ?? '');
    if ($question === '') {
        reply(400, false);
    }
    $lines[] = $question . "\n" . ($answer === '' ? '-' : $answer);
}

$body = "Novi odgovor iz upitnika za roditelje na sajtu vrticmazza.rs\n"
    . 'Poslato: ' . date('d.m.Y. H:i') . "\n\n"
    . implode("\n\n", $lines) . "\n";

$headers = implode("\r\n", [
    'From: Sajt Vrtic Mazza <' . FROM . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
]);
$subject = '=?UTF-8?B?' . base64_encode(SUBJECT) . '?=';

$sent = mail(TO, $subject, $body, $headers, '-f' . FROM);
reply($sent ? 200 : 500, $sent);
