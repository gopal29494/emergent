# 📋 Quick Reference: Google OAuth Setup

## 🎯 **EXACT Redirect URIs to Add**

Copy-paste these into Google Cloud Console → OAuth 2.0 Web Client:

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

---

## 📍 **Where to Add Them**

1. https://console.cloud.google.com/
2. APIs & Services → Credentials
3. Click your Web OAuth Client ID
4. Section: **"Authorized redirect URIs"**
5. Click **"+ ADD URI"** for each URL above
6. Click **"SAVE"**

---

## ✅ **After Adding URIs:**

Your credentials should show:
- **4 redirect URIs** listed
- **Client ID** (copy this)
- **Client Secret** (copy this)

**Then provide me:**
1. New Web Client ID
2. New Web Client Secret

I'll update the app immediately!

---

## 🧪 **Quick Tests (No OAuth needed)**

### Test Backend:
```
https://nevermiss.preview.emergentagent.com/api/health
```

### Test Demo Mode:
```
https://nevermiss.preview.emergentagent.com/demo
```

### Test Main App:
```
https://nevermiss.preview.emergentagent.com
```

---

## 📱 **Best Way to Test OAuth**

1. Download **Expo Go** on your phone
2. Scan QR code from dev server
3. Try Google sign-in on device
4. OAuth works MUCH better on real devices!

---

## ❓ **Still Getting Errors?**

### "Something went wrong signing in"
→ Redirect URIs not added yet OR not saved (click SAVE!)

### "Access blocked"
→ Enable Google Calendar API in Google Console

### "Unauthorized"
→ Using old credentials, need new Client ID & Secret

---

## 📞 **I Need From You:**

After creating new OAuth client:
- [ ] New **Web Client ID**
- [ ] New **Web Client Secret**

Then I'll update `.env` file and restart the app!
