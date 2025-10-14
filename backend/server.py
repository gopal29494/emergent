from fastapi import FastAPI, HTTPException, APIRouter
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import os
from dotenv import load_dotenv
from datetime import datetime, timedelta
from pathlib import Path
from supabase import create_client, Client
import httpx
from emergentintegrations.llm.chat import LlmChat, UserMessage
import logging

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Initialize Supabase
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")
EMERGENT_LLM_KEY = os.getenv("EMERGENT_LLM_KEY")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_ANON_KEY)

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Pydantic models
class UserProfile(BaseModel):
    google_id: str
    email: str
    name: str
    access_token: str
    refresh_token: Optional[str] = None

class UserPreferences(BaseModel):
    user_id: str
    default_reminder_minutes: int = 10
    alarm_sound_enabled: bool = True
    vibration_enabled: bool = True

class CalendarEvent(BaseModel):
    event_id: str
    title: str
    description: Optional[str] = None
    start_time: str
    end_time: str
    location: Optional[str] = None

class AlarmSettings(BaseModel):
    event_id: str
    reminder_minutes: int
    enabled: bool

# Helper function to get AI summary
async def get_ai_summary(text: str) -> str:
    """Generate AI summary for meeting titles/descriptions"""
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"summary_{datetime.now().timestamp()}",
            system_message="You are a helpful assistant that creates short, clear summaries of meeting titles and descriptions. Keep summaries under 50 characters."
        ).with_model("openai", "gpt-4o-mini")
        
        user_message = UserMessage(
            text=f"Create a very short summary (under 50 characters) for this meeting: {text}"
        )
        
        response = await chat.send_message(user_message)
        return response.strip() if response else text[:50]
    except Exception as e:
        logger.error(f"AI Summary error: {e}")
        return text[:50]

# Root endpoint
@api_router.get("/")
async def root():
    return {"message": "Auto Calendar Alarm API", "status": "running"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

# User Authentication & Profile
@api_router.post("/auth/login")
async def login_user(user_profile: UserProfile):
    """Store or update user profile after Google OAuth"""
    try:
        # Check if user exists
        result = supabase.table("users").select("*").eq("google_id", user_profile.google_id).execute()
        
        user_data = {
            "google_id": user_profile.google_id,
            "email": user_profile.email,
            "name": user_profile.name,
            "access_token": user_profile.access_token,
            "refresh_token": user_profile.refresh_token,
            "last_login": datetime.now().isoformat()
        }
        
        if result.data and len(result.data) > 0:
            # Update existing user
            response = supabase.table("users").update(user_data).eq("google_id", user_profile.google_id).execute()
            user_id = result.data[0]["id"]
        else:
            # Create new user
            user_data["created_at"] = datetime.now().isoformat()
            response = supabase.table("users").insert(user_data).execute()
            user_id = response.data[0]["id"]
        
        # Create default preferences if new user
        if not result.data:
            prefs = {
                "user_id": user_id,
                "default_reminder_minutes": 10,
                "alarm_sound_enabled": True,
                "vibration_enabled": True
            }
            supabase.table("preferences").insert(prefs).execute()
        
        return {"success": True, "user_id": user_id, "message": "Login successful"}
    except Exception as e:
        logger.error(f"Login error: {e}")
        raise HTTPException(status_code=500, detail=f"Login failed: {str(e)}")

@api_router.get("/auth/user/{google_id}")
async def get_user(google_id: str):
    """Get user profile by Google ID"""
    try:
        result = supabase.table("users").select("*").eq("google_id", google_id).execute()
        
        if not result.data or len(result.data) == 0:
            raise HTTPException(status_code=404, detail="User not found")
        
        return result.data[0]
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Get user error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get user: {str(e)}")

# Calendar Events
@api_router.get("/calendar/events/{google_id}")
async def get_calendar_events(google_id: str, days_ahead: int = 7):
    """Fetch upcoming calendar events from Google Calendar"""
    try:
        # Get user's access token
        user_result = supabase.table("users").select("access_token").eq("google_id", google_id).execute()
        
        if not user_result.data or len(user_result.data) == 0:
            raise HTTPException(status_code=404, detail="User not found")
        
        access_token = user_result.data[0]["access_token"]
        
        # Fetch events from Google Calendar API
        now = datetime.now().isoformat() + 'Z'
        time_max = (datetime.now() + timedelta(days=days_ahead)).isoformat() + 'Z'
        
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://www.googleapis.com/calendar/v3/calendars/primary/events",
                params={
                    "timeMin": now,
                    "timeMax": time_max,
                    "singleEvents": True,
                    "orderBy": "startTime",
                    "maxResults": 50
                },
                headers={
                    "Authorization": f"Bearer {access_token}"
                }
            )
        
        if response.status_code != 200:
            logger.error(f"Google Calendar API error: {response.text}")
            raise HTTPException(status_code=response.status_code, detail="Failed to fetch calendar events")
        
        events_data = response.json()
        events = []
        
        for item in events_data.get("items", []):
            # Skip all-day events
            if "dateTime" not in item.get("start", {}):
                continue
            
            event = {
                "event_id": item["id"],
                "title": item.get("summary", "Untitled Event"),
                "description": item.get("description", ""),
                "start_time": item["start"]["dateTime"],
                "end_time": item["end"]["dateTime"],
                "location": item.get("location", "")
            }
            events.append(event)
        
        return {"events": events, "count": len(events)}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Get events error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch events: {str(e)}")

@api_router.post("/calendar/summarize")
async def summarize_event(event: CalendarEvent):
    """Generate AI summary for a calendar event"""
    try:
        text_to_summarize = f"{event.title}"
        if event.description:
            text_to_summarize += f" - {event.description}"
        
        summary = await get_ai_summary(text_to_summarize)
        return {"event_id": event.event_id, "summary": summary}
    except Exception as e:
        logger.error(f"Summarize error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to summarize: {str(e)}")

# User Preferences
@api_router.get("/preferences/{user_id}")
async def get_preferences(user_id: str):
    """Get user preferences"""
    try:
        result = supabase.table("preferences").select("*").eq("user_id", user_id).execute()
        
        if not result.data or len(result.data) == 0:
            # Return default preferences
            return {
                "user_id": user_id,
                "default_reminder_minutes": 10,
                "alarm_sound_enabled": True,
                "vibration_enabled": True
            }
        
        return result.data[0]
    except Exception as e:
        logger.error(f"Get preferences error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get preferences: {str(e)}")

@api_router.put("/preferences/{user_id}")
async def update_preferences(user_id: str, preferences: UserPreferences):
    """Update user preferences"""
    try:
        prefs_data = {
            "user_id": user_id,
            "default_reminder_minutes": preferences.default_reminder_minutes,
            "alarm_sound_enabled": preferences.alarm_sound_enabled,
            "vibration_enabled": preferences.vibration_enabled,
            "updated_at": datetime.now().isoformat()
        }
        
        # Check if preferences exist
        result = supabase.table("preferences").select("*").eq("user_id", user_id).execute()
        
        if result.data and len(result.data) > 0:
            # Update existing
            response = supabase.table("preferences").update(prefs_data).eq("user_id", user_id).execute()
        else:
            # Create new
            response = supabase.table("preferences").insert(prefs_data).execute()
        
        return {"success": True, "preferences": response.data[0]}
    except Exception as e:
        logger.error(f"Update preferences error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to update preferences: {str(e)}")

# Alarm Settings
@api_router.get("/alarms/{user_id}")
async def get_alarm_settings(user_id: str):
    """Get all alarm settings for a user"""
    try:
        result = supabase.table("alarm_settings").select("*").eq("user_id", user_id).execute()
        return {"alarms": result.data if result.data else []}
    except Exception as e:
        logger.error(f"Get alarms error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get alarms: {str(e)}")

@api_router.post("/alarms/{user_id}")
async def save_alarm_setting(user_id: str, alarm: AlarmSettings):
    """Save or update alarm setting for an event"""
    try:
        alarm_data = {
            "user_id": user_id,
            "event_id": alarm.event_id,
            "reminder_minutes": alarm.reminder_minutes,
            "enabled": alarm.enabled,
            "updated_at": datetime.now().isoformat()
        }
        
        # Check if alarm setting exists
        result = supabase.table("alarm_settings").select("*").eq("user_id", user_id).eq("event_id", alarm.event_id).execute()
        
        if result.data and len(result.data) > 0:
            # Update existing
            response = supabase.table("alarm_settings").update(alarm_data).eq("user_id", user_id).eq("event_id", alarm.event_id).execute()
        else:
            # Create new
            alarm_data["created_at"] = datetime.now().isoformat()
            response = supabase.table("alarm_settings").insert(alarm_data).execute()
        
        return {"success": True, "alarm": response.data[0]}
    except Exception as e:
        logger.error(f"Save alarm error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to save alarm: {str(e)}")

@api_router.delete("/alarms/{user_id}/{event_id}")
async def delete_alarm_setting(user_id: str, event_id: str):
    """Delete alarm setting for an event"""
    try:
        response = supabase.table("alarm_settings").delete().eq("user_id", user_id).eq("event_id", event_id).execute()
        return {"success": True, "message": "Alarm deleted"}
    except Exception as e:
        logger.error(f"Delete alarm error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to delete alarm: {str(e)}")

# Sync endpoint
@api_router.post("/sync/{google_id}")
async def sync_calendar(google_id: str):
    """Trigger calendar sync"""
    try:
        events_response = await get_calendar_events(google_id)
        return {
            "success": True,
            "synced_at": datetime.now().isoformat(),
            "events_count": events_response["count"]
        }
    except Exception as e:
        logger.error(f"Sync error: {e}")
        raise HTTPException(status_code=500, detail=f"Sync failed: {str(e)}")

# Include the router in the main app
app.include_router(api_router)
