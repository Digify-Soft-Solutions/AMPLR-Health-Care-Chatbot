import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY 
    || process.env.SUPABASE_ANON_KEY 
    || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    || '';

export const isSupabaseEnabled = Boolean(supabaseUrl && supabaseKey);

function createSafeFallbackClient() {
    const fallbackResult = Promise.resolve({ data: null, error: new Error('Supabase credentials not configured in environment variables') });
    const handler = {
        get(target, prop) {
            if (prop === 'then') {
                return fallbackResult.then.bind(fallbackResult);
            }
            if (prop === 'catch') {
                return fallbackResult.catch.bind(fallbackResult);
            }
            if (typeof prop === 'string') {
                return () => new Proxy({}, handler);
            }
            return undefined;
        }
    };
    return {
        from: () => new Proxy({}, handler)
    };
}

export const supabase = isSupabaseEnabled
    ? createClient(supabaseUrl, supabaseKey, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
        }
    })
    : createSafeFallbackClient();

export default supabase;
