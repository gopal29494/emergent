# 🚀 Auto Calendar Alarm - Complete Setup Guide

## 📋 Table of Contents
1. [Google OAuth Configuration](#google-oauth-configuration)
2. [Supabase Database Setup](#supabase-database-setup)
3. [Testing the App](#testing-the-app)
4. [Troubleshooting](#troubleshooting)

---

## 🔐 Google OAuth Configuration

### Step 1: Add Redirect URIs

The error "accounts.google.com refused to connect" happens because the redirect URIs are not configured in Google Cloud Console.

**Go to:** [Google Cloud Console](https://console.cloud.google.com/)

1. Select your project
2. Navigate to: **APIs & Services** → **Credentials**
3. Click on your **Web application** OAuth 2.0 Client ID
4. Scroll to **Authorized redirect URIs**
5. Click **+ ADD URI** and add these URLs one by one:

```
https://auth.expo.io/@anonymous/auto-calendar-alarm
http://localhost:19006
https://nevermiss.preview.emergentagent.com
```

6. Click **SAVE** at the bottom

### Your OAuth Client IDs (Already Configured):
- **Android:** `307789054325-85p4g1utvc3b51jgt50oim76bo2h7rae.apps.googleusercontent.com`
- **iOS:** `307789054325-pkciq9k9cvap9v6mes2asfiu0rd203kj.apps.googleusercontent.com`
- **Web:** `307789054325-07lnu8jnuceqlid10tfsv80a52vcitth.apps.googleusercontent.com`

---

## 🗄️ Supabase Database Setup

### Step 1: Open Supabase Dashboard

Go to: https://rqnaguhatmzzpfxbysec.supabase.co

### Step 2: Run SQL Script

1. Click **"SQL Editor"** in the left sidebar
2. Click **"New Query"**
3. **Copy and paste** this SQL script:

```sql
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
```

4. Click the green **"Run"** button (or press Ctrl/Cmd + Enter)
5. You should see: **"Success. No rows returned"**

### Step 3: Verify Tables

1. Click **"Table Editor"** in the left sidebar
2. You should see 3 new tables:
   - `users`
   - `preferences`
   - `alarm_settings`

✅ **Database setup complete!**

---

## 🧪 Testing the App

### Option 1: Test Backend (Quick Check)

Open your browser and visit:
- Health Check: https://nevermiss.preview.emergentagent.com/api/health
- API Info: https://nevermiss.preview.emergentagent.com/api/

You should see JSON responses.

### Option 2: Demo Mode (No OAuth Required)

Navigate to the demo page to test backend connectivity:
- **URL:** `https://nevermiss.preview.emergentagent.com/demo`

This lets you test the backend without Google sign-in.

### Option 3: Test on Physical Device (Recommended)

Google OAuth works best on physical devices:

1. **Download Expo Go app:**
   - iOS: [App Store](https://apps.apple.com/app/expo-go/id982107779)
   - Android: [Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. **Scan the QR code** from the Expo Metro bundler
3. **Sign in with Google** - should work on device!

### Option 4: Web Preview (Limited OAuth)

- Open: https://nevermiss.preview.emergentagent.com
- OAuth may have restrictions in web browsers
- Use physical device for full experience

---

## 🔧 Troubleshooting

### Issue: "accounts.google.com refused to connect"
**Solution:** Add the redirect URIs to Google Cloud Console (see Step 1 above)

### Issue: "Failed to fetch calendar events"
**Possible causes:**
1. Supabase tables not created → Run SQL script
2. Invalid access token → Sign out and sign in again
3. Calendar API not enabled → Enable in Google Cloud Console

### Issue: Notifications not working
**Solution:** 
- Notifications only work on physical devices (not web or simulators)
- Ensure you granted notification permissions when prompted

### Issue: App won't load
**Solution:**
1. Check if backend is running: `https://nevermiss.preview.emergentagent.com/api/health`
2. Clear Metro bundler cache and restart
3. Try opening in Expo Go on a physical device

---

## 📱 App Features

Once everything is set up:

1. **Sign in with Google** → Access your calendar
2. **Home Tab** → View upcoming meetings, toggle alarms
3. **Alarms Tab** → See all scheduled alarms
4. **Settings Tab** → Customize reminder times (5/10/15/30 min), sound, vibration
5. **Auto-sync** → Calendar refreshes every 15 minutes
6. **AI Summaries** → Meeting titles summarized by GPT-4o-mini

---

## 🎯 Next Steps

1. ✅ Complete Google OAuth redirect URI setup
2. ✅ Run Supabase SQL script
3. ✅ Test on physical device with Expo Go
4. ✅ Sign in with your Google account
5. ✅ Enable alarms for your meetings!

---

## 📞 Need Help?

If you encounter any issues:
1. Check the troubleshooting section above
2. Verify all setup steps were completed
3. Test the demo mode first: `/demo`
4. Check backend health: `/api/health`

**Backend API:** https://nevermiss.preview.emergentagent.com/api/
**Frontend:** https://nevermiss.preview.emergentagent.com
