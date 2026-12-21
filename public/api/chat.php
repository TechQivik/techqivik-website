<?php
/* Visitor side of the website chat.
   A team member answers if they are online; otherwise the AI assistant replies. */
declare(strict_types=1);
require __DIR__ . '/_lib.php';
require __DIR__ . '/_ai.php';

$in = input();
$action = $_GET['action'] ?? '';

if ($action === 'send') {
    $text = clean((string) ($in['text'] ?? ''), 2000);
    if ($text === '') fail('Type a message first.');
    rate_limit('msg', 30, 600);
    $id = (string) ($in['id'] ?? '');
    $token = (string) ($in['token'] ?? '');
    $new = $id === '';
    if ($new) {
        rate_limit('newchat', 6, 3600);
        $id = bin2hex(random_bytes(8));
        $token = bin2hex(random_bytes(16));
    }
    [$msg, $notify, $chat] = with_chat($id, function (&$chat) use ($id, $new, $token, $text, $in) {
        if ($new) {
            $chat = [
                'id' => $id, 'token' => hash('sha256', $token), 'created' => time(), 'updated' => time(),
                'n' => 0, 'messages' => [], 'ai' => true, 'seen_at' => 0, 'team_at' => 0, 'polled_at' => time(), 'notified_at' => 0, 'ai_busy' => 0,
                'visitor' => ['page' => one_line((string) ($in['page'] ?? ''), 200), 'agent' => one_line($_SERVER['HTTP_USER_AGENT'] ?? '', 200)],
            ];
        } elseif (!is_array($chat) || !hash_equals($chat['token'], hash('sha256', $token))) {
            fail('This chat has ended. Please start a new one.', 403);
        }
        $msg = add_message($chat, 'visitor', $text);
        remember_contact($chat, $text);
        $chat['polled_at'] = time();
        // Email the team for a new chat, or when a chat comes back after a quiet spell.
        $quiet = $chat['notified_at'] < time() - 900 && $chat['seen_at'] <= $chat['notified_at'];
        $notify = $chat['notified_at'] === 0 || $quiet;
        if ($notify) $chat['notified_at'] = time();
        return [$msg, $notify, $chat];
    }, $new);
    if ($notify) {
        $who = trim(($chat['visitor']['email'] ?? '') . ' ' . ($chat['visitor']['phone'] ?? '')) ?: 'A visitor';
        send_mail(
            (string) cfg('mail_to'),
            "New website chat: " . mb_substr($text, 0, 60),
            "$who wrote in the website chat:\n\n$text\n\n"
            . (team_online() ? "Reply within " . cfg('team_wait_seconds') . " seconds, or the AI assistant will answer." : "No one is signed in to the team inbox, so the AI assistant is answering.")
            . "\n\nOpen the conversation: " . rtrim((string) cfg('site_url'), '/') . "/admin/#$id\n"
        );
    }
    send_json(['id' => $id, 'token' => $new ? $token : null, 'message' => ['id' => $msg['id'], 'from' => 'visitor', 'text' => $msg['text'], 'at' => $msg['at']]]);
}

if ($action === 'poll') {
    $id = (string) ($in['id'] ?? '');
    $token = (string) ($in['token'] ?? '');
    $after = max(0, (int) ($in['after'] ?? 0));
    rate_limit('poll', 120, 60);

    // Decide, under the lock, whether the AI should answer now.
    [$due, $snapshot] = with_chat($id, function (&$chat) use ($token) {
        if (!is_array($chat) || !hash_equals($chat['token'], hash('sha256', $token))) fail('This chat has ended. Please start a new one.', 403);
        $chat['polled_at'] = time();
        return [ai_due($chat), $chat];
    });
    if ($due) {
        with_chat($id, function (&$chat) { $chat['ai_busy'] = time(); });
        $reply = ai_reply($snapshot);
        $fallback = $reply === null;
        with_chat($id, function (&$chat) use ($reply, $fallback) {
            $chat['ai_busy'] = 0;
            $last = last_message($chat);
            if (!$last || $last['from'] !== 'visitor') return;       // someone answered meanwhile
            if ($fallback) {
                if (($chat['fallback_at'] ?? 0) > time() - 600) { $chat['ai_skip'] = $last['id']; return; }
                $chat['fallback_at'] = time();
                add_message($chat, 'ai', FALLBACK_REPLY, ['fallback' => true]);
            } else {
                add_message($chat, 'ai', $reply);
            }
        });
    }
    $chat = with_chat($id, fn(&$c) => $c);
    $lastV = last_visitor_at($chat);
    $last = last_message($chat);
    send_json([
        'messages' => public_messages($chat, $after),
        'team_online' => team_online(),
        'seen' => $last && $last['from'] === 'visitor' && $chat['seen_at'] >= $lastV,
        'typing' => !empty($chat['ai_busy']) && $chat['ai_busy'] > time() - 40,
        'ai' => (bool) $chat['ai'],
    ]);
}

fail('Unknown action.', 404);

/* The AI answers when the newest message is the visitor's and no person has picked it up in time. */
function ai_due(array $chat): bool
{
    $last = last_message($chat);
    if (!$chat['ai'] || !$last || $last['from'] !== 'visitor') return false;
    if (($chat['ai_skip'] ?? 0) === $last['id']) return false;
    if (!empty($chat['ai_busy']) && $chat['ai_busy'] > time() - 45) return false;
    $now = time();
    if ($chat['team_at'] > $now - 60 * (int) cfg('team_takeover_minutes')) return false;   // a person is handling this chat
    if (!team_online()) return $now - $last['at'] >= 3;                                    // nobody signed in: answer straight away
    if ($chat['seen_at'] >= $last['at']) return $now - $chat['seen_at'] >= (int) cfg('seen_wait_seconds');
    return $now - $last['at'] >= (int) cfg('team_wait_seconds');
}
