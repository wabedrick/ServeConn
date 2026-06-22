<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        // Create Permissions
        Permission::create(['name' => 'access video calls']);

        // Create Roles and Assign Permissions
        $roleCustomer = Role::create(['name' => 'Customer']);
        
        $roleBasicProvider = Role::create(['name' => 'Basic Provider']);
        
        $roleConsultant = Role::create(['name' => 'Consultant']);
        $roleConsultant->givePermissionTo('access video calls');
    }
}
