# 🚀 Auto Calendar Alarm - Complete Setup Guide

## ⚠️ CRITICAL: Google OAuth Setup (Fix "Something went wrong" error)

### Why You're Getting Errors:
- **"Something went wrong trying to finish signing in"** = Wrong redirect URIs
- **"Access blocked / Unauthorized"** = OAuth credentials not configured properly

---

## 🔐 **STEP-BY-STEP: Configure Google OAuth**

### **Step 1: Create New OAuth 2.0 Web Client**

1. Go to: https://console.cloud.google.com/
2. Select your project (or create one)
3. Click **"APIs & Services"** → **"Credentials"**
4. Click **"+ CREATE CREDENTIALS"** → **"OAuth client ID"**
5. Application type: **"Web application"**
6. Name: **"Auto Calendar Alarm - Web"**

### **Step 2: Add ALL 4 Redirect URIs**

In the **"Authorized redirect URIs"** section, click **"+ ADD URI"** and add these **EXACTLY** (one by one):

```
https://auth.expo.io/@anonymous/auto-calendar-alarm
```

```
https://nevermiss.preview.emergentagent.com
```

```
http://localhost:19006
```

```
exp://localhost:19000
```

7. Click **"CREATE"**
8. **IMPORTANT:** Copy the **Client ID** and **Client Secret** shown

### **Step 3: Update Your App**

You need to provide me with your new credentials:
- **Web Client ID:** (starts with numbers, ends in `.apps.googleusercontent.com`)
- **Web Client Secret:** (starts with `GOCSPX-`)

I'll update the app configuration with these.

---

## ✅ **What Each Redirect URI Does:**

1. **`https://auth.expo.io/@anonymous/auto-calendar-alarm`**
   - For mobile devices (Expo Go app)
   - Most important for Android/iOS testing

2. **`https://nevermiss.preview.emergentagent.com`**
   - For web preview
   - Makes browser testing work

3. **`http://localhost:19006`**
   - For local development
   - Web browser testing

4. **`exp://localhost:19000`**
   - For Expo development server
   - Mobile deep linking

---

## 🗄️ Supabase Database Setup

### Go to: https://rqnaguhatmzzpfxbysec.supabase.co

1. Click **"SQL Editor"** in left sidebar
2. Click **"New Query"**
3. **Copy and paste** this SQL:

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

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);
CREATE INDEX IF NOT EXISTS idx_preferences_user_id ON preferences(user_id);
CREATE INDEX IF NOT EXISTS idx_alarm_settings_user_id ON alarm_settings(user_id);
CREATE INDEX IF NOT EXISTS idx_alarm_settings_event_id ON alarm_settings(event_id);
```

4. Click **"RUN"** (green button)
5. Verify in **"Table Editor"** that 3 tables were created

---

## 🧪 **Testing Options**

### ✅ **Option 1: Backend Test (No Login Required)**

Open these URLs in browser:
- https://nevermiss.preview.emergentagent.com/api/health
- https://nevermiss.preview.emergentagent.com/api/

Should see JSON responses = Backend is working! ✅

### ✅ **Option 2: Demo Mode (No OAuth)**

- Navigate to: https://nevermiss.preview.emergentagent.com/demo
- Test backend without Google sign-in

### ✅ **Option 3: Physical Device (RECOMMENDED)**

**Why?** Google OAuth works BEST on real devices!

1. **Download Expo Go:**
   - iOS: https://apps.apple.com/app/expo-go/id982107779
   - Android: https://play.google.com/store/apps/details?id=host.exp.exponent

2. **Scan QR code** from your Expo dev server
3. **Sign in with Google** → Should work perfectly!

### ✅ **Option 4: Web Preview**

- https://nevermiss.preview.emergentagent.com
- After adding redirect URIs, this should work

---

## 🔧 **Troubleshooting**

### ❌ "Something went wrong trying to finish signing in"
**Fix:** You haven't added all 4 redirect URIs yet. Go back to Step 2.

### ❌ "Access blocked / Unauthorized"
**Fix:** 
1. Check that Calendar API is enabled in Google Console
2. Verify redirect URIs are saved (click "SAVE" button!)
3. Use new Web Client ID in app

### ❌ "Failed to fetch calendar events"
**Fix:**
1. Run Supabase SQL script
2. Sign out and sign in again
3. Check backend: https://nevermiss.preview.emergentagent.com/api/health

### ❌ Preview doesn't load
**Fix:**
1. Check backend health endpoint
2. Clear browser cache
3. Try demo mode first

---

## 📋 **Setup Checklist**

- [ ] Create new OAuth 2.0 Web Client in Google Console
- [ ] Add all 4 redirect URIs
- [ ] Enable Google Calendar API
- [ ] Provide new Client ID & Secret to update app
- [ ] Run Supabase SQL script
- [ ] Test backend health endpoint
- [ ] Try demo mode
- [ ] Test on physical device with Expo Go

---

## 📞 **Need Your New Credentials**

Once you complete Google OAuth setup, provide:
1. **New Web Client ID**
2. **New Web Client Secret**

I'll update the app immediately!

---

## 🎯 **Expected URLs in Google Console**

Your OAuth screen should look like this:

**Authorized redirect URIs:**
✅ `https://auth.expo.io/@anonymous/auto-calendar-alarm`
✅ `https://nevermiss.preview.emergentagent.com`
✅ `http://localhost:19006`
✅ `exp://localhost:19000`

**Authorized JavaScript origins:** (Optional, but helpful)
✅ `https://nevermiss.preview.emergentagent.com`
✅ `http://localhost:19006`
