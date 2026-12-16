import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'ВСТАВЬ_PROJECT_URL';
const SUPABASE_KEY = 'sb_publishable_3M-rI4Mouj9CsGPmlGxzWQ_rrJaSw5K';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
