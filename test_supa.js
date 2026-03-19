const supabase = require('./config/supabase.js');

async function test() {
    console.log("Testing insert...");
    const res = await supabase
        .from('users')
        .insert([{ email: 'test_user_999@example.com', password_hash: 'hash123', full_name: 'Test Name 999', role: 'user' }])
        .select()
        .single();
    
    console.log("Result:", JSON.stringify(res, null, 2));
}

test();
