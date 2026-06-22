<?php
use App\Models\User;

$user = User::find(3);
if ($user) {
    $user->phone_number = '+1234567890';
    $user->save();
    echo "Provider 3 phone number updated.\n";
}
