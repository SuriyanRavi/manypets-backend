require('dotenv').config({ path: '.env' });
const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcrypt');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function setup() {
    const email = 'admin@manypets.com';
    const pwd = 'Admin123!';
    console.log("Setting up admin...", email);

    // 1. Create Supabase Auth User (using Anon Key via signup)
    const { data: authData, error: authError } = await supabase.auth.signUp({
        email, password: pwd, options: { data: { full_name: 'System Admin' } }
    });
    
    // We expect it to succeed or fail if exists.
    if (authError && authError.message !== 'User already registered') {
         console.log("Auth Error:", authError.message);
    }
    
    // 2. Fetch or create in public.users
    const { data: user } = await supabase.from('users').select('*').eq('email', email).maybeSingle();
    if (user) {
         if (user.role !== 'admin') {
             const { error } = await supabase.from('users').update({ role: 'admin' }).eq('email', email);
             console.log(error ? "Update Error: " + error.message : "Updated to Admin role!");
         } else {
             console.log("Admin account already successfully configured!");
         }
    } else {
         const hash = await bcrypt.hash(pwd, 10);
         const { error } = await supabase.from('users').insert([{
             id: authData?.user?.id || 'admin-abc-123',
             email, full_name: 'System Admin', role: 'admin', password_hash: hash
         }]);
         if (error) console.log("Insert Error:", error.message);
         else console.log("Inserted admin successfully!");
    }

    // 3. Test insurance_plans table 
    const { error: planErr } = await supabase.from('insurance_plans').select('id').limit(1);
    if (planErr) {
         console.warn("⚠️ ERROR: 'insurance_plans' table is missing or RLS is blocking it! Error:", planErr.message);
    } else {
         console.log("✅ insurance_plans table exists and works!");
    }

    // 4. Test claims table 
    const { error: claimErr } = await supabase.from('claims').select('id').limit(1);
    if (claimErr) {
         console.warn("⚠️ ERROR: 'claims' table is missing or RLS is blocking it! Error:", claimErr.message);
    } else {
         console.log("✅ claims table exists and works!");
    }

    process.exit(0);
}
setup();
