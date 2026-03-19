require('dotenv').config();
const supabase = require('./config/supabase');

(async () => {
    console.log("Fetching global claims...");
    const { data, error } = await supabase.from('claims').select('*, pets(*), users(*)');
    if (error) {
        console.error("Supabase Error:", error);
    } else {
        console.dir(data, { depth: null });
        console.log("Total claims count:", data ? data.length : 0);
    }
})();
