"""
Automatic Supabase Table Creation Script
Run this to automatically create all required tables in Supabase
"""

from supabase import create_client
import os
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")

print("🚀 Starting Supabase Table Creation...")
print(f"📍 Supabase URL: {SUPABASE_URL}")

try:
    supabase = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)
    print("✅ Connected to Supabase")
    
    # SQL commands to create tables
    sql_commands = """
    -- Users table
    CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        google_id VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) NOT NULL,
        name VARCHAR(255),
        access_token TEXT,
        refresh_token TEXT,
        last_login TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- User preferences table
    CREATE TABLE IF NOT EXISTS preferences (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        default_reminder_minutes INTEGER DEFAULT 10,
        alarm_sound_enabled BOOLEAN DEFAULT TRUE,
        vibration_enabled BOOLEAN DEFAULT TRUE,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(user_id)
    );

    -- Alarm settings table
    CREATE TABLE IF NOT EXISTS alarm_settings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        event_id VARCHAR(255) NOT NULL,
        reminder_minutes INTEGER DEFAULT 10,
        enabled BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        UNIQUE(user_id, event_id)
    );

    -- Create indexes for better performance
    CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);
    CREATE INDEX IF NOT EXISTS idx_preferences_user_id ON preferences(user_id);
    CREATE INDEX IF NOT EXISTS idx_alarm_settings_user_id ON alarm_settings(user_id);
    CREATE INDEX IF NOT EXISTS idx_alarm_settings_event_id ON alarm_settings(event_id);
    """
    
    print("\n⚠️  IMPORTANT: Supabase Python SDK doesn't support direct SQL execution.")
    print("📋 You need to run this SQL manually in Supabase Dashboard:\n")
    print("=" * 80)
    print("1. Go to: https://rqnaguhatmzzpfxbysec.supabase.co")
    print("2. Click 'SQL Editor' → 'New Query'")
    print("3. Copy and paste the SQL below:")
    print("=" * 80)
    print(sql_commands)
    print("=" * 80)
    print("\n4. Click 'RUN' button")
    print("5. Verify tables in 'Table Editor'")
    print("\n✅ After creating tables, restart the backend:")
    print("   sudo supervisorctl restart backend")
    
except Exception as e:
    print(f"❌ Error: {e}")
    print("\n💡 Manual Setup Required:")
    print("=" * 80)
    print(sql_commands)
    print("=" * 80)
