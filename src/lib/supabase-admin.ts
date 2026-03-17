// ===========================================
// Supabase 서버 전용 클라이언트 (service_role)
// API Route에서만 사용 — RLS 우회, 외부 노출 금지
// ===========================================

import 'server-only';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

let _client: SupabaseClient | null = null;

export const supabaseAdmin: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    if (!_client) {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (!url) throw new Error('NEXT_PUBLIC_SUPABASE_URL is not set');
      if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set');
      _client = createClient(url, key);
    }
    return (_client as unknown as Record<string, unknown>)[prop as string];
  },
});
