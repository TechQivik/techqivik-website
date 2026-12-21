<?php
/* Shared code for the TechQIVIK website API.
   Settings and secrets live in techqivik-config.php, one folder ABOVE public_html,
   so they are never published to GitHub or served to visitors. */
declare(strict_types=1);

const TQ_DEFAULTS = [
    'admin_password'        => '',
    'site_url'              => 'https://www.techqivik.com',
    'mail_to'               => 'info@techqivik.com',
    'mail_from'             => 'info@techqivik.com',
    'mail_from_name'        => 'TechQIVIK Website',
    'smtp_host'             => 'smtp.hostinger.com',
    'smtp_port'             => 465,
    'smtp_secure'           => 'ssl',   // ssl (465), tls (587) or none
    'smtp_user'             => 'info@techqivik.com',
    'smtp_pass'             => '',
    'anthropic_api_key'     => '',
    'ai_model'              => 'claude-haiku-5-5',
    'ai_url'                => 'https://api.anthropic.com/v1/messages',
    'team_wait_seconds'     => 45,      // team online: AI waits this long for a person to answer
    'seen_wait_seconds'     => 180,     // team opened the chat: AI waits this long for their reply
    'team_takeover_minutes' => 20,      // after a team reply, AI stays quiet in that chat this long
    'data_dir'              => '',
];

function cfg(string $key)
{
    static $c = null;
    if ($c === null) {
        $c = TQ_DEFAULTS;
        $path = config_path();
        if ($path) {
            $loaded = require $path;
            if (is_array($loaded)) $c = array_merge($c, $loaded);
        }
    }
    return $c[$key] ?? null;
}

function config_path(): ?string
{
    $candidates = [];
    if (!empty($_SERVER['DOCUMENT_ROOT'])) $candidates[] = dirname(rtrim($_SERVER['DOCUMENT_ROOT'], '/')) . '/techqivik-config.php';
    $candidates[] = dirname(__DIR__, 2) . '/techqivik-config.php';
    if (getenv('TQ_CONFIG')) array_unshift($candidates, getenv('TQ_CONFIG'));
    foreach ($candidates as $p) if (is_file($p)) return $p;
    return null;
}

function data_dir(string $sub = ''): string
{
    $base = cfg('data_dir') ?: dirname(__DIR__, 2) . '/techqivik-data';
    $dir = rtrim($base, '/') . ($sub ? "/$sub" : '');
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    if (!is_dir($dir) || !is_writable($dir)) fail('The server cannot save chats. Check the data folder in DEPLOY-GUIDE.md.', 500);
    if ($sub === '' && !is_file("$dir/.htaccess")) @file_put_contents("$dir/.htaccess", "Require all denied\n");
    return $dir;
}

/* ---------- requests and replies ---------- */

function send_json(array $data, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function fail(string $message, int $code = 400): void
{
    send_json(['error' => $message], $code);
}

/* Only JSON POSTs are accepted. A cross-site form cannot send JSON without
   the browser asking first, which blocks forged requests. */
function input(): array
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail('Use POST.', 405);
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') === false) fail('Send JSON.', 415);
    $raw = file_get_contents('php://input', false, null, 0, 40000);
    $data = json_decode($raw ?: '', true);
    if (!is_array($data)) fail('The request could not be read.');
    return $data;
}

function clean(string $s, int $max): string
{
    $s = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $s) ?? '';
    return mb_substr(trim($s), 0, $max);
}

function one_line(string $s, int $max): string
{
    return clean(str_replace(["\r", "\n"], ' ', $s), $max);
}

function secret(): string
{
    $f = data_dir() . '/secret.key';
    if (!is_file($f)) @file_put_contents($f, bin2hex(random_bytes(32)), LOCK_EX);
    return (string) @file_get_contents($f);
}

function visitor_key(): string
{
    return substr(hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', secret()), 0, 24);
}

/* Allows at most $max actions per $seconds for this visitor. */
function rate_limit(string $bucket, int $max, int $seconds): void
{
    $f = data_dir('limits') . '/' . $bucket . '-' . visitor_key() . '.json';
    $h = fopen($f, 'c+');
    flock($h, LOCK_EX);
    $now = time();
    $hits = array_values(array_filter(json_decode(stream_get_contents($h) ?: '[]', true) ?: [], fn($t) => $t > $now - $seconds));
    $blocked = count($hits) >= $max;
    if (!$blocked) $hits[] = $now;
    ftruncate($h, 0); rewind($h); fwrite($h, json_encode($hits));
    flock($h, LOCK_UN); fclose($h);
    if ($blocked) fail('Too many requests. Please wait a few minutes and try again.', 429);
}

function log_line(string $file, string $text): void
{
    $f = data_dir() . "/$file";
    if (is_file($f) && filesize($f) > 200000) @rename($f, "$f.old");
    @file_put_contents($f, date('c') . " $text\n", FILE_APPEND | LOCK_EX);
}

/* ---------- email ---------- */

function send_mail(string $to, string $subject, string $body, ?string $replyTo = null): bool
{
    $to = filter_var($to, FILTER_VALIDATE_EMAIL) ?: '';
    $replyTo = $replyTo ? (filter_var($replyTo, FILTER_VALIDATE_EMAIL) ?: null) : null;
    if (!$to) return false;
    $subject = one_line($subject, 180);
    try {
        if (cfg('smtp_pass')) smtp_send($to, $subject, $body, $replyTo);
        elseif (!mail_fallback($to, $subject, $body, $replyTo)) throw new RuntimeException('PHP mail() refused the message.');
        log_line('mail.log', "sent to $to: $subject");
        return true;
    } catch (Throwable $e) {
        log_line('mail.log', "FAILED to $to: " . $e->getMessage());
        return false;
    }
}

function mail_headers(string $to, string $subject, ?string $replyTo, bool $smtp): string
{
    $from = cfg('mail_from');
    $h = [
        'Date: ' . date('r'),
        'From: ' . mb_encode_mimeheader(cfg('mail_from_name'), 'UTF-8') . " <$from>",
        'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . (substr(strrchr($from, '@'), 1) ?: 'localhost') . '>',
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: base64',
    ];
    if ($smtp) { array_splice($h, 2, 0, ["To: <$to>", 'Subject: ' . mb_encode_mimeheader($subject, 'UTF-8')]); }
    if ($replyTo) $h[] = "Reply-To: <$replyTo>";
    return implode("\r\n", $h);
}

function mail_fallback(string $to, string $subject, string $body, ?string $replyTo): bool
{
    return mail($to, mb_encode_mimeheader($subject, 'UTF-8'), chunk_split(base64_encode($body)), mail_headers($to, $subject, $replyTo, false), '-f' . cfg('mail_from'));
}

/* A small SMTP client, enough for Hostinger email (SSL on 465 or STARTTLS on 587). */
function smtp_send(string $to, string $subject, string $body, ?string $replyTo): void
{
    $secure = cfg('smtp_secure');
    $host = cfg('smtp_host');
    $port = (int) cfg('smtp_port');
    $s = @stream_socket_client(($secure === 'ssl' ? 'ssl://' : 'tcp://') . "$host:$port", $no, $err, 15);
    if (!$s) throw new RuntimeException("Cannot reach $host:$port ($err)");
    stream_set_timeout($s, 20);
    $talk = function (?string $line, array $ok) use ($s): string {
        if ($line !== null) fwrite($s, $line . "\r\n");
        $reply = '';
        while (($l = fgets($s, 1024)) !== false) { $reply .= $l; if (strlen($l) < 4 || $l[3] === ' ') break; }
        if (!in_array((int) substr($reply, 0, 3), $ok, true)) throw new RuntimeException('Mail server said: ' . trim($reply ?: 'nothing'));
        return $reply;
    };
    try {
        $talk(null, [220]);
        $hello = 'EHLO ' . (parse_url((string) cfg('site_url'), PHP_URL_HOST) ?: 'localhost');
        $talk($hello, [250]);
        if ($secure === 'tls') {
            $talk('STARTTLS', [220]);
            if (!stream_socket_enable_crypto($s, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) throw new RuntimeException('Could not start TLS.');
            $talk($hello, [250]);
        }
        $talk('AUTH LOGIN', [334]);
        $talk(base64_encode((string) cfg('smtp_user')), [334]);
        $talk(base64_encode((string) cfg('smtp_pass')), [235]);
        $talk('MAIL FROM:<' . cfg('mail_from') . '>', [250]);
        $talk("RCPT TO:<$to>", [250, 251]);
        $talk('DATA', [354]);
        $talk(mail_headers($to, $subject, $replyTo, true) . "\r\n\r\n" . rtrim(chunk_split(base64_encode($body))) . "\r\n.", [250]);
        try { $talk('QUIT', [221]); } catch (Throwable $e) { /* already delivered */ }
    } finally {
        fclose($s);
    }
}

/* ---------- conversations ---------- */

function chat_file(string $id): string
{
    if (!preg_match('/^[a-f0-9]{16}$/', $id)) fail('Unknown conversation.', 404);
    return data_dir('chats') . "/$id.json";
}

/* Opens a conversation with an exclusive lock, lets $fn change it, saves it. */
function with_chat(string $id, callable $fn, bool $create = false)
{
    $f = chat_file($id);
    if (!$create && !is_file($f)) fail('Unknown conversation.', 404);
    $h = fopen($f, 'c+');
    flock($h, LOCK_EX);
    $chat = json_decode(stream_get_contents($h) ?: 'null', true);
    try {
        $result = $fn($chat);
        if (is_array($chat)) {
            ftruncate($h, 0); rewind($h);
            fwrite($h, json_encode($chat, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
            fflush($h);
        }
        return $result;
    } finally {
        flock($h, LOCK_UN);
        fclose($h);
    }
}

function add_message(array &$chat, string $from, string $text, array $extra = []): array
{
    $chat['n'] = ($chat['n'] ?? 0) + 1;
    $m = ['id' => $chat['n'], 'from' => $from, 'text' => $text, 'at' => time()] + $extra;
    $chat['messages'][] = $m;
    $chat['updated'] = time();
    if (count($chat['messages']) > 400) $chat['messages'] = array_slice($chat['messages'], -400);
    return $m;
}

function public_messages(array $chat, int $after): array
{
    $out = [];
    foreach ($chat['messages'] as $m) if ($m['id'] > $after) $out[] = ['id' => $m['id'], 'from' => $m['from'], 'text' => $m['text'], 'at' => $m['at']];
    return $out;
}

function last_visitor_at(array $chat): int
{
    $t = 0;
    foreach ($chat['messages'] as $m) if ($m['from'] === 'visitor') $t = $m['at'];
    return $t;
}

function last_message(array $chat): ?array
{
    return $chat['messages'] ? end($chat['messages']) : null;
}

/* Picks up an email address or phone number typed into the chat. */
function remember_contact(array &$chat, string $text): void
{
    if (preg_match('/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i', $text, $m)) $chat['visitor']['email'] = strtolower($m[0]);
    if (preg_match('/(?:\+?\d[\d\s-]{8,}\d)/', $text, $m) && strlen(preg_replace('/\D/', '', $m[0])) >= 10) $chat['visitor']['phone'] = trim($m[0]);
}

/* ---------- team presence ---------- */

function team_online(): bool
{
    $f = data_dir() . '/team.json';
    $t = is_file($f) ? (json_decode((string) file_get_contents($f), true) ?: []) : [];
    return empty($t['away']) && ($t['seen'] ?? 0) > time() - 90;
}

function team_state(array $change = []): array
{
    $f = data_dir() . '/team.json';
    $t = is_file($f) ? (json_decode((string) file_get_contents($f), true) ?: []) : [];
    if ($change) { $t = array_merge($t, $change); file_put_contents($f, json_encode($t), LOCK_EX); }
    return $t;
}
