import 'react-native-url-polyfill/auto';
import { createClient, processLock } from '@supabase/supabase-js';
import { AppState } from 'react-native';
import appConfig from '../../app.config';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = appConfig.SUPABASE.project_url;
const supabaseAnonKey = appConfig.SUPABASE.api_key;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        lock: processLock
    }
});

AppState.addEventListener('change', (state) => {
    if (state === 'active') {
        supabase.auth.startAutoRefresh()
    } else {
        supabase.auth.stopAutoRefresh()
    }
});