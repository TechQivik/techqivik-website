<?php
/* TechQIVIK website settings and secrets.
   Put this file ONE FOLDER ABOVE public_html on Hostinger (see DEPLOY-GUIDE.md).
   Never upload it to GitHub. */
return [
    // Password for the team inbox at www.techqivik.com/admin (at least 10 characters).
    'admin_password' => 'CHANGE-THIS-to-a-long-password',

    // Where enquiries and chat alerts go, and the mailbox that sends them.
    'mail_to'   => 'info@techqivik.com',
    'mail_from' => 'info@techqivik.com',
    'smtp_user' => 'info@techqivik.com',
    'smtp_pass' => '',               // the password of the info@techqivik.com mailbox

    // AI replies. Leave empty to use a polite holding reply instead.
    'anthropic_api_key' => '',
    'ai_model'          => 'claude-haiku-5-5',

    // How long the AI waits for a person when the team inbox is open (seconds).
    'team_wait_seconds' => 45,
];
