<?php

$vendorDir = __DIR__ . '/../vendor';
$spatieDir = $vendorDir . '/spatie/laravel-permission/src';

if (!is_dir($spatieDir)) {
    return;
}

// Helper to require files
function require_files_in_dir($dir) {
    if (!is_dir($dir)) return;
    foreach (glob($dir . '/*.php') as $filename) {
        require_once $filename;
    }
}

// 1. Contracts (Interfaces)
require_files_in_dir($spatieDir . '/Contracts');

// 2. Exceptions
require_files_in_dir($spatieDir . '/Exceptions');

// 2.5 Commands (Fixes CacheReset not found error)
require_files_in_dir($spatieDir . '/Commands');

// 3. Core Classes - Load EVERYTHING in the root src dir
foreach (glob($spatieDir . '/*.php') as $filename) {
    require_once $filename;
}

// 4. Traits
require_files_in_dir($spatieDir . '/Traits');

// 5. Models (if referenced directly)
require_files_in_dir($spatieDir . '/Models');

// 6. Service Provider
if (file_exists($spatieDir . '/PermissionServiceProvider.php')) {
    require_once $spatieDir . '/PermissionServiceProvider.php';
}
