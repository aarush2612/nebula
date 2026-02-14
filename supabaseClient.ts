import { createClient } from '@supabase/supabase-js';

// Your keys are configured!
const supabaseUrl = 'https://dxojhmqkxczdjqhplbck.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4b2pobXFreGN6ZGpxaHBsYmNrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEwNzIwNzYsImV4cCI6MjA4NjY0ODA3Nn0.5ruU9fP90np9nNkQ8iWLeDF4UyX7D0jt4Yy6v5rEz48';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);