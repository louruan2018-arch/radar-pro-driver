import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// A publishable key é pública por definição. Nunca coloque uma secret/service_role aqui.
const SUPABASE_URL = 'https://qjqbnnrthrgeunhatdid.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_0zohzDLkGXYW24fxJVzxxQ_gfe7PAqC';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
