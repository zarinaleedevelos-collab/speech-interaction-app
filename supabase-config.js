// This file configures Supabase for the Bicol Assistant project
// Note: You need to replace 'YOUR_SUPABASE_URL' and 'YOUR_SUPABASE_ANON_KEY' 
// with actual credentials from your Supabase project dashboard.

const SUPABASE_URL = 'https://kgerbljwbjughqnegvlv.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtnZXJibGp3Ymp1Z2hxbmVndmx2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkyMjUxNzcsImV4cCI6MjA5NDgwMTE3N30.4fjB3RM4ioWfRGA8tKJwGm3uYlxTYHYfKHBMYY3fKz0';

// Initialize Supabase Client if the script is loaded
let supabaseClient = null;
if (window.supabase) {
    try {
        if(SUPABASE_URL !== 'YOUR_SUPABASE_URL' && SUPABASE_URL !== '') {
            supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
            console.log("Supabase client initialized successfully");
        } else {
            console.warn("Supabase credentials not configured. Using local storage instead.");
        }
    } catch (error) {
        console.error("Failed to initialize Supabase client:", error);
    }
} else {
    console.warn("Supabase library not loaded. Ensure CDN is included in HTML.");
}

// Supabase Utility Functions

/**
 * Save a speech history record to Supabase
 * @param {Object} historyData - The history object
 */
async function saveHistoryToSupabase(historyData) {
    if (!supabaseClient) return null;
    
    try {
        const { data, error } = await supabaseClient
            .from('speech_history')
            .insert([
                {
                    id: historyData.id,
                    source_language: historyData.source_language,
                    target_language: historyData.target_language,
                    original_text: historyData.original_text,
                    translated_text: historyData.translated_text,
                    confidence_score: historyData.confidence_score,
                    created_at: historyData.created_at
                }
            ]);
            
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error saving history to Supabase:', error);
        logSystemError('Database Error', `Failed to save history: ${error.message}`);
        return null;
    }
}

/**
 * Fetch all history records from Supabase
 */
async function fetchHistoryFromSupabase() {
    if (!supabaseClient) return null;
    
    try {
        const { data, error } = await supabaseClient
            .from('speech_history')
            .select('*')
            .order('created_at', { ascending: false });
            
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error fetching history:', error);
        logSystemError('Database Error', `Failed to fetch history: ${error.message}`);
        return null;
    }
}

/**
 * Save user settings to Supabase
 * @param {Object} settingsData - The settings object
 */
async function saveSettingsToSupabase(settingsData) {
    if (!supabaseClient) return null;
    
    try {
        const { data, error } = await supabaseClient
            .from('user_settings')
            .insert([
                {
                    dark_mode: settingsData.dark_mode,
                    font_size: settingsData.font_size,
                    speech_rate: settingsData.speech_rate,
                    preferred_voice: settingsData.preferred_voice,
                    updated_at: new Date().toISOString()
                }
            ]);
            
        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error saving settings:', error);
        logSystemError('Database Error', `Failed to save settings: ${error.message}`);
        return null;
    }
}

/**
 * Log a system error
 * @param {string} type - Error type
 * @param {string} msg - Error message
 */
async function logSystemError(type, msg) {
    if (!supabaseClient) return;
    
    try {
        await supabaseClient
            .from('system_logs')
            .insert([
                {
                    log_type: type,
                    message: msg
                }
            ]);
    } catch (error) {
        console.error('Critical failure logging error:', error);
    }
}
