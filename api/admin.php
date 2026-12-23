<?php
/* Team inbox: sign in, read chats, reply, and check the setup. */
declare(strict_types=1);
require __DIR__ . '/_lib.php';
require __DIR__ . '/_ai.php';

$https = ($_SERVER['HTTPS'] ?? '') === 'on' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
session_name('tq_team');
session_set_cookie_params(['lifetime' => 0, 'path' => '/api/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
session_start();

$in = input();
$action = $_GET['action'] ?? '';

if ($action === 'login') {
    rate_limit('login', 8, 900);
    $pass = (string) cfg('admin_password');
    if (strlen($pass) < 10) fail('Set an admin_password of at least 10 characters in techqivik-config.php first.', 503);
    if (!hash_equals($pass, (string) ($in['password'] ?? ''))) fail('That password is not right.', 401);
    session_regenerate_id(true);
    $_SESSION['team'] = true;
    send_json(['ok' => true]);
}
if ($action === 'logout') { $_SESSION = []; session_destroy(); send_json(['ok' => true]); }
if (empty($_SESSION['team'])) fail('Sign in first.', 401);
session_write_close();   // let several requests run at once

switch ($action) {
    case 'list':
        $state = team_state(['seen' => time()]);
        $rows = [];
        foreach (glob(data_dir('chats') . '/*.json') ?: [] as $f) {
            $c = json_decode((string) file_get_contents($f), true);
            if (!is_array($c) || !$c['messages']) continue;
            $last = last_message($c);
            $unread = 0;
            foreach ($c['messages'] as $m) if ($m['from'] === 'visitor' && $m['at'] > $c['seen_at']) $unread++;
            $rows[] = [
                'id' => $c['id'], 'updated' => $c['updated'], 'email' => $c['visitor']['email'] ?? '', 'phone' => $c['visitor']['phone'] ?? '',
                'last' => mb_substr($last['text'], 0, 140), 'last_from' => $last['from'], 'unread' => $unread, 'ai' => $c['ai'],
                'online' => $c['polled_at'] > time() - 30,
            ];
        }
        usort($rows, fn($a, $b) => $b['updated'] <=> $a['updated']);
        send_json(['chats' => array_slice($rows, 0, 300), 'away' => !empty($state['away'])]);

    case 'open':
        $id = (string) ($in['id'] ?? '');
        $c = with_chat($id, function (&$c) use ($in) {
            if (!empty($in['mark'])) $c['seen_at'] = time();
            return $c;
        });
        unset($c['token']);
        $c['online'] = $c['polled_at'] > time() - 30;
        send_json(['chat' => $c]);

    case 'reply':
        $id = (string) ($in['id'] ?? '');
        $text = clean((string) ($in['text'] ?? ''), 3000);
        if ($text === '') fail('Type a reply first.');
        $c = with_chat($id, function (&$c) use ($text) {
            $away = $c['polled_at'] < time() - 60 && !empty($c['visitor']['email']);
            add_message($c, 'team', $text, $away ? ['emailed' => true] : []);
            $c['team_at'] = time();
            $c['seen_at'] = time();
            return $c;
        });
        $last = last_message($c);
        if (!empty($last['emailed'])) {
            $ok = send_mail($c['visitor']['email'], 'Reply from TechQIVIK', "Hello,\n\nThank you for chatting with us. Here is our reply:\n\n$text\n\nYou can reply to this email or continue the chat at " . cfg('site_url') . "\n\nTechQIVIK\n" . cfg('mail_to'), (string) cfg('mail_to'));
            if (!$ok) with_chat($id, function (&$c) { $c['messages'][count($c['messages']) - 1]['emailed'] = false; $c['messages'][count($c['messages']) - 1]['email_failed'] = true; });
        }
        send_json(['ok' => true]);

    case 'ai':
        $on = !empty($in['on']);
        with_chat((string) ($in['id'] ?? ''), function (&$c) use ($on) { $c['ai'] = $on; });
        send_json(['ok' => true]);

    case 'delete':
        @unlink(chat_file((string) ($in['id'] ?? '')));
        send_json(['ok' => true]);

    case 'away':
        team_state(['away' => !empty($in['away']), 'seen' => time()]);
        send_json(['ok' => true]);

    case 'status':
        $tail = function ($f) { $f = data_dir() . "/$f"; return is_file($f) ? array_slice(file($f, FILE_IGNORE_NEW_LINES), -5) : []; };
        send_json([
            'config' => (bool) config_path(),
            'mail_to' => cfg('mail_to'),
            'smtp' => (bool) cfg('smtp_pass'),
            'ai' => ai_configured(),
            'model' => cfg('ai_model'),
            'wait' => (int) cfg('team_wait_seconds'),
            'mail_log' => $tail('mail.log'),
            'ai_log' => $tail('ai.log'),
        ]);

    case 'test_email':
        $ok = send_mail((string) cfg('mail_to'), 'Test email from your website', "This is a test from the TechQIVIK team inbox.\nIf you can read this, website emails are working.");
        $ok ? send_json(['ok' => true]) : fail('The email was not sent. See the email log below.', 502);

    case 'test_ai':
        $r = ai_reply(['messages' => [['from' => 'visitor', 'text' => 'In one sentence, what does TechQIVIK do?']], 'visitor' => []]);
        $r !== null ? send_json(['ok' => true, 'reply' => $r]) : fail(ai_configured() ? 'The AI did not answer. See the AI log below.' : 'Add anthropic_api_key to techqivik-config.php first.', 502);
}
fail('Unknown action.', 404);
