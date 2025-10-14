"""
Supabase Database Initialization Script

This script creates the necessary tables in Supabase for the Auto Calendar Alarm app.

Run this once to set up your database:
python init_supabase_tables.py
"""

from supabase import create_client
import os
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")

supabase = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)

print("Initializing Supabase tables...")

# Note: Tables need to be created via Supabase Dashboard SQL Editor
# Copy and paste the following SQL commands into your Supabase SQL Editor:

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

print("\n" + "="*80)
print("SUPABASE DATABASE SETUP INSTRUCTIONS")
print("="*80)
print("\n1. Go to your Supabase project dashboard")
print("2. Navigate to 'SQL Editor' in the left sidebar")
print("3. Click 'New Query'")
print("4. Copy and paste the SQL commands below:")
print("\n" + "="*80)
print(sql_commands)
print("="*80)
print("\n5. Click 'Run' to execute the SQL")
print("\n6. Verify tables are created by checking the 'Table Editor'")
print("\nYour database will then be ready for the Auto Calendar Alarm app!")
print("="*80)
