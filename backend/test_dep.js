try {
    const sb = require('@supabase/supabase-js');
    console.log('Supabase loaded successfully');
} catch (e) {
    console.error('Failed to load:', e);
}
