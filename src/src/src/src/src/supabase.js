
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://kkucevkmyilunapcvczi.supabase.co";

const supabasePublishableKey = sb_publishable_xgKGY8m8iGCzJ839GFeGfg_ysebueWu;

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
);
