<?php

use App\Models\User;

$u2 = User::find(2);
if ($u2) {
    // Spatie roles might need to be assigned by name
    $u2->assignRole('Customer');
    echo "Assigned Customer role to User 2\n";
}

$u3 = User::find(3);
if ($u3) {
    $u3->assignRole('Consultant');
    echo "Assigned Consultant role to User 3\n";
}
