import { createClient } from '@supabase/supabase-js'

// 请在Supabase官网创建项目后填入以下信息
const supabaseUrl = 'YOUR_SUPABASE_URL'
const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
