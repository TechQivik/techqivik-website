<?php
/* Contact form: emails the enquiry to the TechQIVIK inbox. */
declare(strict_types=1);
require __DIR__ . '/_lib.php';

$in = input();
if (!empty($in['trap'])) send_json(['ok' => true]);   // filled by bots only
$name = one_line((string) ($in['name'] ?? ''), 100);
$email = one_line((string) ($in['email'] ?? ''), 150);
$phone = one_line((string) ($in['phone'] ?? ''), 40);
$interest = one_line((string) ($in['interest'] ?? ''), 80);
$message = clean((string) ($in['message'] ?? ''), 5000);
if ($name === '' || $message === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Fill in your name, a valid email address and a message.');
rate_limit('contact', 5, 3600);

$body = "New enquiry from the website contact form\n\nName: $name\nEmail: $email\n" . ($phone ? "Phone: $phone\n" : '') . ($interest ? "Interested in: $interest\n" : '') . "\n$message\n\nReply to this email to answer $name directly.\n";
send_mail((string) cfg('mail_to'), "Website enquiry from $name", $body, $email)
    ? send_json(['ok' => true])
    : fail('The message could not be sent right now.', 502);
