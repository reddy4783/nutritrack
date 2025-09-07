import math
import re
from typing import List
from pathlib import Path
from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
import os
from datetime import datetime, timezone, timedelta
import logging
from fastapi.params import Body
from google.cloud import firestore, storage
from google.cloud.firestore_v1 import FieldFilter
from pydantic import BaseModel
from dotenv import load_dotenv  
import pandas as pd
import numpy as np

from models import (
    UserProfile,
    UserSignupData,
    UserLoginData,
    UserSettings,
    RecommendIn,
    RecommendOut,
    MealRecommendations,
    Recipe,
    Plan7DOut,
    PlanDay,
    UserProfileForModel,
    DietPlanSelection,
    DietPlanTracking,
    DashboardSummary,
    SelectPlanRequest,
    MealCompletionRequest,
    RemoveMealRequest,
    RecipeRatingIn   
)
from auth_service import AuthService, security
from email_service import EmailService
from find_image import get_images_links
from utils import upload_recipes_csv_to_firestore, fetch_recipes_in_batches

logging.basicConfig(level=logging.INFO)
app = FastAPI(title="NutriTrack API", version="1.0.0")

load_dotenv()  

logger = logging.getLogger(__name__)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

auth_service = AuthService()
email_service = EmailService()

try:
    os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = "service.json"
    db = firestore.Client()
    logger.info("Firestore client initialized successfully")
except Exception as e:
    logger.error(f"Failed to initialize Firestore: {e}")
    db = None

try:
    storage_client = storage.Client()
    logger.info("Cloud Storage client initialized successfully")
    bucket_name = "nutritrack-dev.appspot.com"
    bucket = storage_client.bucket(bucket_name)
    if not bucket.exists():
        bucket = storage_client.create_bucket(bucket_name)
        logger.info(f"Created new bucket: {bucket_name}")
except Exception as e:
    logger.error(f"Failed to initialize Cloud Storage: {e}")
    storage_client = None
    bucket = None

@app.get("/")
async def root():
    return {"message": "NutriTrack API is running"}

@app.post("/api/users/signup", response_model=UserProfile)
async def create_user_profile(user_data: UserSignupData):
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")
    
    try:
        user_doc = {
            "uid": user_data.uid,
            "email": user_data.email,
            "first_name": user_data.first_name,
            "last_name": user_data.last_name,
            "age": user_data.age,
            "weight": user_data.weight,
            "height": user_data.height,
            "gender": user_data.gender,
            "food_preference": user_data.food_preference,
            "fitness_goal": user_data.fitness_goal,
            "activity_level": user_data.activity_level,
            "health_conditions": user_data.health_conditions,
            "other_health_conditions": user_data.other_health_conditions,
            "profile_image": None,
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat()
        }
        
        db.collection("users").document(user_data.uid).set(user_doc)
        
        settings_doc = {
            "uid": user_data.uid,
            "email_notifications": True,
            "push_notifications": True,
            "meal_reminders": True,
            "hydration_reminders": True,
            "weekly_reports": True,
            "data_sharing": False,
            "analytics_tracking": True,
            "language": "en",
            "theme": "system"
        }
        db.collection("user_settings").document(user_data.uid).set(settings_doc)
        
        try:
            await email_service.send_welcome_email(
                user_data.email,
                f"{user_data.first_name} {user_data.last_name}"
            )
        except Exception as e:
            logger.error(f"Failed to send welcome email: {e}")
        
        return UserProfile(**user_doc)
        
    except Exception as e:
        logger.error(f"Failed to create user profile: {e}")
        raise HTTPException(status_code=500, detail="Failed to create user profile")

@app.post("/api/auth/login")
async def login_user(login_data: UserLoginData):
    try:
        await email_service.send_login_notification(
            login_data.email,
            "127.0.0.1" 
        )
        return {"message": "Login notification sent"}
    except Exception as e:
        logger.error(f"Failed to send login notification: {e}")
        return {"message": "Login processed"}

@app.get("/api/users/{uid}", response_model=UserProfile)
async def get_user_profile(uid: str, token_data: dict = Depends(auth_service.verify_token)):
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")
    
    # Extract user ID from token
    token_uid = token_data.get("sub") or token_data.get("uid")
    
    if token_uid != uid:
        raise HTTPException(status_code=403, detail="Access denied")
    
    try:
        doc = db.collection("users").document(uid).get()
        if not doc.exists:
            raise HTTPException(status_code=404, detail="User profile not found")
        
        return UserProfile(**doc.to_dict())
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get user profile: {e}")
        raise HTTPException(status_code=500, detail="Failed to get user profile")

@app.put("/api/users/{uid}", response_model=UserProfile)
async def update_user_profile(uid: str, user_data: dict, token_data: dict = Depends(auth_service.verify_token)):
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")
    
    # Extract user ID from token
    token_uid = token_data.get("sub") or token_data.get("uid")
    
    if token_uid != uid:
        raise HTTPException(status_code=403, detail="Access denied")
    
    try:
        # Get existing profile
        doc = db.collection("users").document(uid).get()
        if not doc.exists:
            raise HTTPException(status_code=404, detail="User profile not found")
        
        existing_profile = doc.to_dict()
        
        # Update profile
        user_data["updated_at"] = datetime.utcnow().isoformat()
        db.collection("users").document(uid).update(user_data)
        
        # Get updated profile
        updated_doc = db.collection("users").document(uid).get()
        updated_profile = updated_doc.to_dict()
        
        # Send profile update email
        try:
            await email_service.send_profile_update_email(
                existing_profile["email"],
                f"{existing_profile['first_name']} {existing_profile['last_name']}"
            )
        except Exception as e:
            logger.error(f"Failed to send profile update email: {e}")
        
        return UserProfile(**updated_profile)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to update user profile: {e}")
        raise HTTPException(status_code=500, detail="Failed to update user profile")

@app.delete("/api/users/{uid}")
async def delete_user_profile(uid: str, token_data: dict = Depends(auth_service.verify_token)):
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")
    
    # Extract user ID from token
    token_uid = token_data.get("sub") or token_data.get("uid")
    
    if token_uid != uid:
        raise HTTPException(status_code=403, detail="Access denied")
    
    try:
        # Get user profile before deletion for email
        doc = db.collection("users").document(uid).get()
        if doc.exists:
            user_profile = doc.to_dict()
            
            # Send account deletion email
            try:
                await email_service.send_account_deletion_email(
                    user_profile["email"],
                    f"{user_profile['first_name']} {user_profile['last_name']}"
                )
            except Exception as e:
                logger.error(f"Failed to send account deletion email: {e}")
        
        # Delete user profile
        db.collection("users").document(uid).delete()
        # Delete user settings
        db.collection("user_settings").document(uid).delete()
        
        return {"message": "User profile deleted successfully"}
        
    except Exception as e:
        logger.error(f"Failed to delete user profile: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete user profile")

@app.get("/api/users/{uid}/settings", response_model=UserSettings)
async def get_user_settings(uid: str, token_data: dict = Depends(auth_service.verify_token)):
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")
    
    # Extract user ID from token
    token_uid = token_data.get("sub") or token_data.get("uid")
    
    if token_uid != uid:
        raise HTTPException(status_code=403, detail="Access denied")
    
    try:
        doc = db.collection("user_settings").document(uid).get()
        if not doc.exists:
            # Create default settings if they don't exist
            default_settings = {
                "uid": uid,
                "email_notifications": True,
                "push_notifications": True,
                "meal_reminders": True,
                "hydration_reminders": True,
                "weekly_reports": True,
                "data_sharing": False,
                "analytics_tracking": True,
                "language": "en",
                "theme": "system"
            }
            db.collection("user_settings").document(uid).set(default_settings)
            return UserSettings(**default_settings)
        
        return UserSettings(**doc.to_dict())
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get user settings: {e}")
        raise HTTPException(status_code=500, detail="Failed to get user settings")

@app.put("/api/users/{uid}/settings", response_model=UserSettings)
async def update_user_settings(uid: str, settings_data: dict, token_data: dict = Depends(auth_service.verify_token)):
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")
    
    # Extract user ID from token
    token_uid = token_data.get("sub") or token_data.get("uid")
    
    if token_uid != uid:
        raise HTTPException(status_code=403, detail="Access denied")
    
    try:
        # Update settings
        existing_doc = db.collection("users").document(uid).get()
        if not existing_doc.exists:
            raise HTTPException(status_code=404, detail="User profile not found")
        existing_profile = existing_doc.to_dict()
        db.collection("user_settings").document(uid).update(settings_data)
        
        # Send profile update email
        try:
            await email_service.send_profile_update_email(
                existing_profile["email"],
                f"{existing_profile['first_name']} {existing_profile['last_name']}"
            )
        except Exception as e:
            logger.error(f"Failed to send profile update email: {e}")
        # Get updated settings
        updated_doc = db.collection("user_settings").document(uid).get()
        return UserSettings(**updated_doc.to_dict())
        
    except Exception as e:
        logger.error(f"Failed to update user settings: {e}")
        raise HTTPException(status_code=500, detail="Failed to update user settings")


# New endpoint for uploading profile image
from fastapi import UploadFile, File
from datetime import datetime
import uuid

@app.post("/api/users/{uid}/profile-image")
async def upload_profile_image(
    uid: str,
    image_data: UploadFile = File(...),
    token_data: dict = Depends(auth_service.verify_token),
):
    if not db or not storage_client:
        raise HTTPException(status_code=500, detail="Storage services not available")

    token_uid = token_data.get("sub") or token_data.get("uid")
    if token_uid != uid:
        raise HTTPException(status_code=403, detail="Access denied")

    extension = image_data.filename.split(".")[-1]
    image_name = f"profile_images/{uid}_{uuid.uuid4()}.{extension}"

    
    blob = bucket.blob(image_name)
    blob.upload_from_file(image_data.file, content_type=image_data.content_type)
    blob.make_public()
    image_url = blob.public_url

    user_ref = db.collection("users").document(uid)
    user_ref.update({
        "profile_image": image_url,
        "updated_at": datetime.utcnow().isoformat()
    })
    
    try:
        await email_service.send_profile_image_update_email(
            user_ref.get().to_dict()["email"],
            f"{user_ref.get().to_dict()['first_name']} {user_ref.get().to_dict()['last_name']}"
        )
    except Exception as e:
        logger.error(f"Failed to send profile image update email: {e}")

    return {"message": "Profile image uploaded successfully", "image_url": image_url}


@app.post("/api/auth/google-signin")
async def google_signin(user_data: dict):
    """Handle Google sign-in and check if profile is complete"""
    try:
        uid = user_data.get("uid")
        email = user_data.get("email")
        
        if not uid or not email:
            raise HTTPException(status_code=400, detail="Missing user data")
        
        # Check if user profile exists
        try:
            doc = db.collection("users").document(uid).get()
            if doc.exists:
                # User exists, send login notification
                try:
                    await email_service.send_login_notification(email, "127.0.0.1")
                except Exception as e:
                    logger.error(f"Failed to send login notification: {e}")
                
                return {"profile_complete": True, "profile": doc.to_dict()}
            else:
                # New user, needs to complete profile
                return {"profile_complete": False}
        except Exception as e:
            logger.error(f"Error checking user profile: {e}")
            return {"profile_complete": False}
            
    except Exception as e:
        logger.error(f"Google sign-in error: {e}")
        raise HTTPException(status_code=500, detail="Google sign-in failed")

@app.post("/api/users/check-email")
async def check_email_exists(email_data: dict):
    """Check if email exists in database"""
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")
    
    email = email_data.get("email")
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")
    
    try:
        # Query users collection for email
        users_ref = db.collection("users")
        query = users_ref.where("email", "==", email).limit(1)
        docs = query.stream()
        
        user_exists = any(True for _ in docs)
        
        if not user_exists:
            raise HTTPException(status_code=404, detail="User not found")
        
        return {"exists": True}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to check email: {e}")
        raise HTTPException(status_code=500, detail="Failed to check email")

from model import (
    ACTIVITY_MAP,
    DietRecommender,
    calc_bmi,
    bmi_category as _bmi_category,
    mifflin_st_jeor_bmr,
    activity_multiplier,
    FoodPref,
    FitnessGoal,
    ActivityLevel,
    HEALTH_OPTIONS,
)

def bmi_category(bmi: float) -> str:
    return _bmi_category(bmi)

# Global recommender instance
recommender: DietRecommender | None = None


def _artifacts_complete(art: str | Path) -> bool:
    art = Path(art)
    needed = [
        "goal_dt.joblib",
        "user_kmeans.scaler.joblib",
        "user_kmeans.model.joblib",
        "recipe_nutrition.scaler.joblib",
        "recipes_lookup.parquet",
    ]
    return all((art / f).exists() for f in needed)


@app.on_event("startup")
def startup_event():
    """
    - Ensure recipes exist in Firestore (if db is available)
    - Train artifacts if missing
    - Initialize DietRecommender with precomputed KNN for fast recommendations
    """
    global recommender

    artifacts_dir = "artifacts"
    recipes_csv = "Data/recipes.csv"
    users_csv = "Data/users.csv"
    recipes_collection = "recipes-data"
    use_firestore = bool(db)

    print("=== Startup: DietRecommender ===")
    os.makedirs(artifacts_dir, exist_ok=True)

    # 1) Upload recipes to Firestore once (if Firestore is enabled)
    if use_firestore:
        try:
            has_any = False
            for _ in db.collection(recipes_collection).limit(1).stream():
                has_any = True
                break
            if not has_any:
                print(f"[Firestore] '{recipes_collection}' empty. Uploading from {recipes_csv}...")
                upload_recipes_csv_to_firestore(
                    db=db,
                    csv_path=recipes_csv,
                    collection_name=recipes_collection
                )
            else:
                print(f"[Firestore] '{recipes_collection}' already populated. Skipping upload.")
        except Exception as e:
            # If Firestore is misconfigured, continue with CSV
            print(f"[Firestore] WARNING: Failed to check/upload recipes: {e}. Falling back to CSV.")
            use_firestore = False

    # 2) Train artifacts only if missing
    if not _artifacts_complete(artifacts_dir):
        print("[Artifacts] Missing. Training models...")
        # Use a temporary recommender just to call train_all (no need to precompute KNN yet)
        trainer = DietRecommender(
            recipes_source="firestore" if use_firestore else "csv",
            db=db if use_firestore else None,
            recipes_collection=recipes_collection,
            recipes_path=recipes_csv,
            artifacts_dir=artifacts_dir,
            precompute_knn=False,
        )
        trainer.train_all(
            recipes_path=recipes_csv,
            users_path=users_csv if os.path.exists(users_csv) else None,
            n_clusters=8,
            artifacts_dir=artifacts_dir,
            min_df=5,
        )
        print("[Artifacts] Training finished.")
    else:
        print("[Artifacts] Found. Skipping training.")

    # 3) Final recommender with precomputed global KNN
    print("[Recommender] Initializing and precomputing KNN index...")
    recommender = DietRecommender(
        recipes_source="firestore" if use_firestore else "csv",
        db=db if use_firestore else None,
        recipes_collection=recipes_collection,
        recipes_path=recipes_csv,
        artifacts_dir=artifacts_dir,
        precompute_knn=True,   # builds scaler + global KNN once
    )
    print("[Recommender] Ready.")

@app.post("/recommend", response_model=RecommendOut)
def recommend_endpoint(body: RecommendIn):
    try:
        user = body.user_profile.model_dump()
        for key in ["food_preferences", "fitness_goal", "activity_level","food_preference"]:
             if key in user and user[key] == "":
                 user[key] = None
        # Validate health conditions
        hc_list = user.get("health_conditions") or []
        if hc_list:
            invalid = [h for h in hc_list if h not in HEALTH_OPTIONS]
            if invalid:
                raise HTTPException(
                    status_code=422,
                    detail=f"Invalid health_conditions: {invalid}. Allowed: {sorted(list(HEALTH_OPTIONS))}",
                )
            # Join to a single string for downstream filtering logic
            user["health_conditions"] = ",".join(hc_list)

        # Infer goal if missing (use trained DT if available, else heuristic)
        goal = (user.get("fitness_goal") or "").strip()
        if not goal:
            predicted = recommender.predict_goal(
                age=user["age"],
                gender=user["gender"],
                height=user["height"],
                weight=user["weight"],
                activity_level=(user.get("activity_level") or ActivityLevel.moderate_active.value),
            )
            goal = predicted or FitnessGoal.maintenance.value
            user["fitness_goal"] = goal

        # Core metrics for top-level response
        bmi_val = calc_bmi(user["weight"], user["height"])

        recs = recommender.recommend_meals(
            user_profile=user,
            meals_per_day=body.meals_per_day,
            k=body.k,
            fitness_goal=goal,
        )

        meals_out: List[MealRecommendations] = []
        for m in recs["recommendations"]:
            meals_out.append(
                MealRecommendations(
                    meal=m["meal"],
                    recipes=[Recipe(**r) for r in m["recipes"]],
                )
            )

        return RecommendOut(
            bmi=bmi_val,
            bmi_category=bmi_category(bmi_val),
            daily_calories_target=recs["daily_calories_target"],
            meal_splits=recs["meal_splits"],
            recommendations=meals_out,
            user_cluster=recs.get("user_cluster"),
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/plan7d", response_model=Plan7DOut)
def plan7d_endpoint(body: RecommendIn):
    try:
        user = body.user_profile.model_dump()
        for key in ["food_preferences", "fitness_goal", "activity_level","food_preference"]:
             if key in user and user[key] == "":
                 user[key] = None

        
        # Validate health conditions
        hc_list = user.get("health_conditions") or []
        if hc_list:
            invalid = [h for h in hc_list if h not in HEALTH_OPTIONS]
            if invalid:
                raise HTTPException(
                    status_code=422,
                    detail=f"Invalid health_conditions: {invalid}. Allowed: {sorted(list(HEALTH_OPTIONS))}",
                )
            user["health_conditions"] = ",".join(hc_list)

        # Infer goal if missing
        goal = (user.get("fitness_goal") or "").strip()
        if not goal:
            predicted = recommender.predict_goal(
                age=user["age"],
                gender=user["gender"],
                height=user["height"],
                weight=user["weight"],
                activity_level=(user.get("activity_level") or ActivityLevel.moderate_active.value),
            )
            goal = predicted or FitnessGoal.maintenance.value
            user["fitness_goal"] = goal

        plan = recommender.plan_7_days(
            user_profile=user,
            meals_per_day=body.meals_per_day,
            k=body.k,
            fitness_goal=goal,
        )

        days = [PlanDay(day=d["day"], target_calories=d["target_calories"], meals=d["meals"]) for d in plan["days"]]

        return Plan7DOut(
            daily_calories_target=plan["daily_calories_target"],
            meal_splits=plan["meal_splits"],
            days=days,
            user_cluster=plan.get("user_cluster"),
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/api/dashboard/{uid}", response_model=DashboardSummary)
async def get_dashboard_summary(uid: str, token_data: dict = Depends(auth_service.verify_token)):
    """Get dashboard summary with current plan, today's recommendations, and progress"""
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")
    
    token_uid = token_data.get("sub") or token_data.get("uid")
    if token_uid != uid:
        raise HTTPException(status_code=403, detail="Access denied")
    
    try:
        # Get user profile for recommendations
        user_doc = db.collection("users").document(uid).get()
        if not user_doc.exists:
            raise HTTPException(status_code=404, detail="User profile not found")
        
        user_profile = user_doc.to_dict()
        for key in ["food_preferences", "fitness_goal", "activity_level","food_preference"]:
             if key in user_profile and user_profile[key] == "":
                 user_profile[key] = None
        
        # Get current active diet plan
        current_plan = None
        plan_query = db.collection("diet_plan_selections").where("uid", "==", uid).where("is_active", "==", True).limit(1)
        plan_docs = list(plan_query.stream())
        
        if plan_docs:
            plan_data = plan_docs[0].to_dict()
            current_plan = DietPlanSelection(**plan_data)
        
        # Get today's recommendation
        today_recommendation = None
        if current_plan:
            # Get recommendation from selected plan for today
            from datetime import datetime, timedelta
            today = datetime.now().date()
            start_date = datetime.fromisoformat(current_plan.start_date).date()
            day_diff = (today - start_date).days + 1
            
            if 1 <= day_diff <= 7:
                plan_data = current_plan.plan_data
                if "days" in plan_data and len(plan_data["days"]) >= day_diff:
                    day_data = plan_data["days"][day_diff - 1]
                    # Convert to RecommendOut format
                    today_recommendation = RecommendOut(
                        bmi=calc_bmi(user_profile["weight"], user_profile["height"]),
                        bmi_category=bmi_category(calc_bmi(user_profile["weight"], user_profile["height"])),
                        daily_calories_target=plan_data.get("daily_calories_target", 2000),
                        meal_splits=plan_data.get("meal_splits", {}),
                        recommendations=[
                            MealRecommendations(
                                meal=meal["meal"],
                                recipes=[Recipe(**recipe) for recipe in meal.get("recipes", [])]
                            ) for meal in day_data.get("meals", [])
                        ]
                    )
        
        if not today_recommendation:
            from datetime import datetime
            today_str = datetime.now().date().isoformat()
            # Get recommendation without plan
            today_recommendation_doc = db.collection("today_recommendations_without_plan").where("date", "==", f"{today_str}_{uid}").limit(1).get()
            if today_recommendation_doc:
                doc = today_recommendation_doc[0]   # first DocumentSnapshot
                today_recommendation = RecommendOut(**doc.to_dict()["recommendation"])
            else:
                today_recommendation = None
                # Generate fresh recommendation if no active plan
                user_profile_model = UserProfileForModel(
                    user_id=uid,
                    age=user_profile["age"],
                    gender=user_profile["gender"],
                    height=user_profile["height"],
                    weight=user_profile["weight"],
                    food_preferences=user_profile.get("food_preference"),
                    fitness_goal=user_profile.get("fitness_goal"),
                    activity_level=user_profile.get("activity_level"),
                    health_conditions=user_profile.get("health_conditions", [])
                )
                
                recommend_request = RecommendIn(user_profile=user_profile_model)
                print("Generating new recommendation for user without plan...")
                today_recommendation = recommend_endpoint(recommend_request)
                db.collection("today_recommendations_without_plan").document().set({
                    "date": f"{today_str}_{uid}",
                    "recommendation": today_recommendation.dict()
                })
        
        # Get today's progress
        from datetime import datetime
        today_str = datetime.now().date().isoformat()
        today_progress = None
        if current_plan:
            progress_doc = db.collection("diet_plan_tracking").document(f"{uid}_{current_plan.plan_id}_{today_str}").get()
            if progress_doc.exists:
                today_progress = DietPlanTracking(**progress_doc.to_dict())
        else:
            progress_doc = db.collection("diet_plan_tracking").document(f"{uid}_{today_str}").get()
            if progress_doc.exists:
                today_progress = DietPlanTracking(**progress_doc.to_dict())
        
        # Get weekly progress
        weekly_progress = []
        if current_plan:
            progress_query = db.collection("diet_plan_tracking").where("uid", "==", uid).where("plan_id", "==", current_plan.plan_id).order_by("date")
            for doc in progress_query.stream():
                weekly_progress.append(DietPlanTracking(**doc.to_dict()))
        
        # Calculate streak
        streak_days = 0
        if weekly_progress:
            # Simple streak calculation - consecutive days with >50% completion
            for progress in weekly_progress:
                if progress.completion_percentage >= 50:
                    streak_days += 1
                else:
                    break
        
        return DashboardSummary(
            uid=uid,
            current_plan=current_plan,
            today_recommendation=today_recommendation,
            today_progress=today_progress,
            weekly_progress=weekly_progress,
            streak_days=streak_days
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get dashboard summary: {e}")
        raise HTTPException(status_code=500, detail="Failed to get dashboard summary")

async def checkIsPlanActive(uid: str) -> bool:
    """Check if user has an active diet plan"""
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")
    
    try:
        plan_query = db.collection("diet_plan_selections").where("uid", "==", uid).where("is_active", "==", True).limit(1)
        plan_docs = list(plan_query.stream())
        
        return len(plan_docs) > 0
        
    except Exception as e:
        logger.error(f"Failed to check active plan: {e}")
        raise HTTPException(status_code=500, detail="Failed to check active plan")


@app.post("/api/dashboard/{uid}/select-plan")
async def select_diet_plan(uid: str, request: SelectPlanRequest, token_data: dict = Depends(auth_service.verify_token)):
    """Select and activate a 7-day diet plan"""
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")
    
    token_uid = token_data.get("sub") or token_data.get("uid")
    if token_uid != uid:
        raise HTTPException(status_code=403, detail="Access denied")
    
    try:
        # Deactivate any existing active plans
        existing_plans = db.collection("diet_plan_selections").where("uid", "==", uid).where("is_active", "==", True)
        for doc in existing_plans.stream():
            doc.reference.update({"is_active": False})
        
        # Create new plan selection
        from datetime import datetime, timedelta
        start_date = datetime.fromisoformat(request.start_date)
        end_date = start_date + timedelta(days=6)
        plan_id = f"{uid}_{int(datetime.now().timestamp())}"
        
        plan_selection = {
            "uid": uid,
            "plan_id": plan_id,
            "selected_at": datetime.utcnow().isoformat(),
            "is_active": True,
            "plan_data": request.plan_data,
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat()
        }
        
        db.collection("diet_plan_selections").document(plan_id).set(plan_selection)
        
        # Initialize tracking for each day
        for day in range(1, 8):
            day_date = start_date + timedelta(days=day-1)
            day_data = None
            if "days" in request.plan_data and len(request.plan_data["days"]) >= day:
                day_data = request.plan_data["days"][day-1]
            
            total_meals = len(day_data.get("meals", [])) if day_data else 0
            target_calories = day_data.get("target_calories", 2000) if day_data else 2000
            
            tracking_doc = {
                "uid": uid,
                "plan_id": plan_id,
                "day": day,
                "date": day_date.date().isoformat(),
                "meals_completed": [],
                "total_meals": total_meals,
                "completion_percentage": 0.0,
                "calories_consumed": 0.0,
                "target_calories": target_calories
            }
            
            db.collection("diet_plan_tracking").document(f"{uid}_{plan_id}_{day_date.date().isoformat()}").set(tracking_doc)
        
        return {"message": "Diet plan selected successfully", "plan_id": plan_id}
        
    except Exception as e:
        logger.error(f"Failed to select diet plan: {e}")
        raise HTTPException(status_code=500, detail="Failed to select diet plan")

@app.post("/api/dashboard/{uid}/complete-meal")
async def complete_meal(uid: str, request: MealCompletionRequest, token_data: dict = Depends(auth_service.verify_token)):
    """Mark a meal as completed for today"""
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")
    
    token_uid = token_data.get("sub") or token_data.get("uid")
    if token_uid != uid:
        raise HTTPException(status_code=403, detail="Access denied")
    
    try:
        # Get current active plan
        plan_query = db.collection("diet_plan_selections").where("uid", "==", uid).where("is_active", "==", True).limit(1)
        plan_docs = list(plan_query.stream())
        
        if not plan_docs:
            today_str = datetime.now().date().isoformat()
            tracking_doc_id = f"{uid}_{today_str}"
            tracking_ref = db.collection("diet_plan_tracking").document(tracking_doc_id)
            tracking_doc = tracking_ref.get()
            
            if not tracking_doc.exists:
                completion_percentage = (1 / 3) * 100 
                meals_completed = []
                meals_completed.append(request.meal_name)
                doc={
                    "uid": uid,
                    "plan_id": "hddd",
                    "day": 1,
                    "date": today_str,
                    "meals_completed": meals_completed,
                    "total_meals": 3,
                    "completion_percentage": completion_percentage,
                    "calories_consumed": request.calories_consumed,
                    "fat_consumed": request.fat_consumed,
                    "carbs_consumed": request.carbs_consumed,
                    "protein_consumed": request.protein_consumed,
                    "fiber_consumed": request.fiber_consumed,
                    "target_calories": 2000
                }
                tracking_ref.set(doc)
            else:
                tracking_data = tracking_doc.to_dict()
                
                # Update meal completion
                meals_completed = tracking_data.get("meals_completed", [])
                if request.meal_name not in meals_completed:
                    meals_completed.append(request.meal_name)
                
                calories_consumed = tracking_data.get("calories_consumed", 0.0) + request.calories_consumed
                protein_consumed = tracking_data.get("protein_consumed", 0.0) + request.protein_consumed
                carbs_consumed = tracking_data.get("carbs_consumed", 0.0) + request.carbs_consumed
                fat_consumed = tracking_data.get("fat_consumed", 0.0) + request.fat_consumed
                fiber_consumed = tracking_data.get("fiber_consumed", 0.0)+ request.fiber_consumed
                
                completion_percentage = (len(meals_completed) / 3) * 100
                
                tracking_ref.update({
                    "meals_completed": meals_completed,
                    "calories_consumed": calories_consumed,
                    "protein_consumed": protein_consumed,
                    "carbs_consumed": carbs_consumed,
                    "fat_consumed": fat_consumed,
                    "fiber_consumed": fiber_consumed,
                    "completion_percentage": completion_percentage
                })

        else:
            plan_data = plan_docs[0].to_dict()
            plan_id = plan_data["plan_id"]
            
            # Get today's tracking document
            today_str = datetime.now().date().isoformat()
            tracking_doc_id = f"{uid}_{plan_id}_{today_str}"
            tracking_ref = db.collection("diet_plan_tracking").document(tracking_doc_id)
            tracking_doc = tracking_ref.get()
            
            if not tracking_doc.exists:
                raise HTTPException(status_code=404, detail="Tracking document not found for today")
            
            tracking_data = tracking_doc.to_dict()
            
            # Update meal completion
            meals_completed = tracking_data.get("meals_completed", [])
            if request.meal_name not in meals_completed:
                meals_completed.append(request.meal_name)
            
            calories_consumed = tracking_data.get("calories_consumed", 0.0) + request.calories_consumed
            protein_consumed = tracking_data.get("protein_consumed", 0.0) + request.protein_consumed
            carbs_consumed = tracking_data.get("carbs_consumed", 0.0) + request.carbs_consumed
            fat_consumed = tracking_data.get("fat_consumed", 0.0) + request.fat_consumed
            fiber_consumed = tracking_data.get("fiber_consumed", 0.0) + request.fiber_consumed
            
            total_meals = tracking_data.get("total_meals", 1)
            completion_percentage = (len(meals_completed) / total_meals) * 100 if total_meals > 0 else 0
            
            # Update tracking document
            tracking_ref.update({
                "meals_completed": meals_completed,
                "calories_consumed": calories_consumed,
                "protein_consumed": protein_consumed,
                "carbs_consumed": carbs_consumed,
                "fat_consumed": fat_consumed,
                "fiber_consumed": fiber_consumed,
                "completion_percentage": completion_percentage
            })
            
            return {
                "message": "Meal completed successfully", 
                "completion_percentage": completion_percentage,
                "nutrition_consumed": {
                    "calories": calories_consumed,
                    "protein": protein_consumed,
                    "carbs": carbs_consumed,
                    "fat": fat_consumed,
                    "fiber": fiber_consumed
                }
            }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to complete meal: {e}")
        raise HTTPException(status_code=500, detail="Failed to complete meal")

@app.post("/api/dashboard/{uid}/remove-meal")
async def remove_meal_completion(uid: str, request: RemoveMealRequest, token_data: dict = Depends(auth_service.verify_token)):
    """Remove a meal completion for today"""
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")
    
    token_uid = token_data.get("sub") or token_data.get("uid")
    if token_uid != uid:
        raise HTTPException(status_code=403, detail="Access denied")
    
    try:
        # Get current active plan
        plan_query = db.collection("diet_plan_selections").where("uid", "==", uid).where("is_active", "==", True).limit(1)
        plan_docs = list(plan_query.stream())
        
        if not plan_docs:
            today_str = datetime.now().date().isoformat()
            tracking_doc_id = f"{uid}_{today_str}"
            tracking_ref = db.collection("diet_plan_tracking").document(tracking_doc_id)
            tracking_doc = tracking_ref.get()
            
            if not tracking_doc.exists:
                raise HTTPException(status_code=404, detail="Tracking document not found for today")
            
            tracking_data = tracking_doc.to_dict()
            
            # For now, we'll recalculate from remaining completed meals
            meals_completed = tracking_data.get("meals_completed", [])
            if request.meal_name in meals_completed:
                meals_completed.remove(request.meal_name)
            
            calories_consumed = tracking_data.get("calories_consumed", 0.0) - request.calories_removed
            protein_consumed = tracking_data.get("protein_consumed", 0.0) - request.protein_removed
            carbs_consumed = tracking_data.get("carbs_consumed", 0.0) - request.carbs_removed
            fat_consumed = tracking_data.get("fat_consumed", 0.0) - request.fat_removed
            fiber_consumed = tracking_data.get("fiber_consumed", 0.0) - request.fiber_removed
            total_meals = tracking_data.get("total_meals", 1)
            completion_percentage = (len(meals_completed) / total_meals) * 100 if total_meals > 0 else 0
            
            # Update tracking document
            tracking_ref.update({
                "meals_completed": meals_completed,
                "completion_percentage": completion_percentage,
                "calories_consumed": calories_consumed,
                "protein_consumed": protein_consumed,
                "carbs_consumed": carbs_consumed,
                "fat_consumed": fat_consumed,
                "fiber_consumed": fiber_consumed
            })
            
            return {
                "message": "Meal removed successfully", 
                "completion_percentage": completion_percentage,
                "nutrition_consumed": {
                    "calories": calories_consumed,
                    "protein": protein_consumed,
                    "carbs": carbs_consumed,
                    "fat": fat_consumed,
                    "fiber": fiber_consumed
                }
            }

        else:
            plan_data = plan_docs[0].to_dict()
            plan_id = plan_data["plan_id"]
            
            # Get today's tracking document
            today_str = datetime.now().date().isoformat()
            tracking_doc_id = f"{uid}_{plan_id}_{today_str}"
            tracking_ref = db.collection("diet_plan_tracking").document(tracking_doc_id)
            tracking_doc = tracking_ref.get()
            
            if not tracking_doc.exists:
                raise HTTPException(status_code=404, detail="Tracking document not found for today")
            
            tracking_data = tracking_doc.to_dict()
            
            # For now, we'll recalculate from remaining completed meals
            meals_completed = tracking_data.get("meals_completed", [])
            if request.meal_name in meals_completed:
                meals_completed.remove(request.meal_name)
            

            calories_consumed = tracking_data.get("calories_consumed", 0.0) - request.calories_removed
            protein_consumed = tracking_data.get("protein_consumed", 0.0) - request.protein_removed
            carbs_consumed = tracking_data.get("carbs_consumed", 0.0) - request.carbs_removed
            fat_consumed = tracking_data.get("fat_consumed", 0.0) - request.fat_removed
            fiber_consumed = tracking_data.get("fiber_consumed", 0.0) - request.fiber_removed
            total_meals = tracking_data.get("total_meals", 1)
            completion_percentage = (len(meals_completed) / total_meals) * 100 if total_meals > 0 else 0
            

            
            # Update tracking document
            tracking_ref.update({
                "meals_completed": meals_completed,
                "completion_percentage": completion_percentage,
                "calories_consumed": calories_consumed,
                "protein_consumed": protein_consumed,
                "carbs_consumed": carbs_consumed,
                "fat_consumed": fat_consumed,
                "fiber_consumed": fiber_consumed
            })
            
            return {"message": "Meal completion removed successfully", "completion_percentage": completion_percentage}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to remove meal completion: {e}")
        raise HTTPException(status_code=500, detail="Failed to remove meal completion")

@app.get("/api/dashboard/{uid}/7day-recommendations", response_model=Plan7DOut)
async def get_7day_recommendations(uid: str, token_data: dict = Depends(auth_service.verify_token)):
    """Get 7-day diet plan recommendations for the user"""
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")
    
    token_uid = token_data.get("sub") or token_data.get("uid")
    if token_uid != uid:
        raise HTTPException(status_code=403, detail="Access denied")
    
    try:
        # Get user profile
        user_doc = db.collection("users").document(uid).get()
        if not user_doc.exists:
            raise HTTPException(status_code=404, detail="User profile not found")
        
        user_profile = user_doc.to_dict()
        for key in ["food_preferences", "fitness_goal", "activity_level","food_preference"]:
             if key in user_profile and user_profile[key] == "":
                 user_profile[key] = None
        
        # Create user profile for model
        user_profile_model = UserProfileForModel(
            user_id=uid,
            age=user_profile["age"],
            gender=user_profile["gender"],
            height=user_profile["height"],
            weight=user_profile["weight"],
            food_preferences=user_profile.get("food_preference"),
            fitness_goal=user_profile.get("fitness_goal"),
            activity_level=user_profile.get("activity_level"),
            health_conditions=user_profile.get("health_conditions", [])
        )
        
        # Generate 7-day plan
        recommend_request = RecommendIn(user_profile=user_profile_model)
        return plan7d_endpoint(recommend_request)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get 7-day recommendations: {e}")
        raise HTTPException(status_code=500, detail="Failed to get 7-day recommendations")


@app.get("/api/dashboard/{uid}/plan-options/{meals_per_day}", response_model=Plan7DOut)
async def get_plan_options(uid: str, meals_per_day: int, token_data: dict = Depends(auth_service.verify_token)):
    """Get 7-day diet plan options with specified meals per day (3, 4, or 5)"""
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")
    
    token_uid = token_data.get("sub") or token_data.get("uid")
    if token_uid != uid:
        raise HTTPException(status_code=403, detail="Access denied")
    
    if meals_per_day not in [3, 4, 5]:
        raise HTTPException(status_code=400, detail="meals_per_day must be 3, 4, or 5")
    
    try:
        # Get user profile
        user_doc = db.collection("users").document(uid).get()
        if not user_doc.exists:
            raise HTTPException(status_code=404, detail="User profile not found")
        
        user_profile = user_doc.to_dict()
        for key in ["food_preferences", "fitness_goal", "activity_level","food_preference"]:
             if key in user_profile and user_profile[key] == "":
                 user_profile[key] = None
        
        # Create user profile for model
        user_profile_model = UserProfileForModel(
            user_id=uid,
            age=user_profile["age"],
            gender=user_profile["gender"],
            height=user_profile["height"],
            weight=user_profile["weight"],
            food_preferences=user_profile.get("food_preference"),
            fitness_goal=user_profile.get("fitness_goal"),
            activity_level=user_profile.get("activity_level"),
            health_conditions=user_profile.get("health_conditions", [])
        )
        
        # Generate 7-day plan with specified meals per day
        recommend_request = RecommendIn(user_profile=user_profile_model, meals_per_day=meals_per_day)
        return plan7d_endpoint(recommend_request)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get plan options: {e}")
        raise HTTPException(status_code=500, detail="Failed to get plan options")

NUTRITION_COLS = [
    "Calories",
    "FatContent",
    "CarbohydrateContent",
    "ProteinContent",
    "SaturatedFatContent",
    "CholesterolContent",
    "SodiumContent",
    "FiberContent",
    "SugarContent",
]

def parse_listish(value):
    if not isinstance(value, str):
        return value if isinstance(value, list) else []
    
    # Handle empty or NaN values
    if not value or value.strip() == "" or str(value).lower() == "nan":
        return []
    
    # Handle R-style c() format
    if value.strip().startswith('c(') and value.strip().endswith(')'):
        # Remove c( and ) wrapper
        content = value.strip()[2:-1]
        
        # Parse quoted strings
        items = []
        current_item = ""
        in_quotes = False
        i = 0
        
        while i < len(content):
            char = content[i]
            
            if char == '"' and (i == 0 or content[i-1] != '\\'):
                if in_quotes:
                    # End of quoted string
                    if current_item.strip():
                        items.append(current_item.strip())
                    current_item = ""
                    in_quotes = False
                else:
                    # Start of quoted string
                    in_quotes = True
            elif in_quotes:
                current_item += char
            elif char == '\n' and not in_quotes:
                # Skip newlines outside quotes
                pass
            elif not in_quotes and char in [' ', '\t']:
                # Skip whitespace outside quotes
                pass
            
            i += 1
        
        # Add any remaining item
        if current_item.strip():
            items.append(current_item.strip())
            
        return items
    
    # Handle comma-separated format (fallback)
    if ',' in value:
        return [v.strip().strip('"') for v in value.split(",") if v.strip()]
    
    # Single item
    return [value.strip().strip('"')] if value.strip() else []

def safe_float(val, default=0.0):
    try:
        val = float(val)
        if math.isnan(val) or math.isinf(val):
            return default
        return val
    except Exception:
        return default

def clean_nan_values(data):
    """Clean NaN values from dictionary to make it JSON serializable"""
    if isinstance(data, dict):
        cleaned = {}
        for key, value in data.items():
            cleaned[key] = clean_nan_values(value)
        return cleaned
    elif isinstance(data, list):
        return [clean_nan_values(item) for item in data]
    elif isinstance(data, float) and pd.isna(data):
        return None
    elif pd.isna(data):
        return None
    else:
        return data

@app.get("/api/recipes/search")
async def search_recipes(
    q: str = Query("", description="Search query"),
    limit: int = Query(10, description="Number of recipes to return")
):
    """Search recipes by name from Firestore with suggestions"""
    try:
        if not q.strip():
            return {"recipes": [], "suggestions": []}

        search_term = q.lower().strip()

        # Firestore doesn't support partial text search well.
        # Simple approach: fetch docs where Name starts with query
        recipes_ref = db.collection("recipes-data")
        query_ref = recipes_ref.where("NameLower", ">=", search_term).where("NameLower", "<=", search_term + "\uf8ff").limit(limit)
        docs = query_ref.stream()

        recipes = []
        suggestions = []
        for doc in docs:
            recipe_dict = doc.to_dict()

            # Ensure list fields
            recipe_dict["RecipeIngredientParts"] = recipe_dict.get("RecipeIngredientParts", [])
            recipe_dict["RecipeInstructions"] = recipe_dict.get("RecipeInstructions", [])

            # Add images
            recipe_dict["Images"] = get_images_links(recipe_dict.get("Name", ""))

            # Suggestions (recipe names)
            suggestions.append(recipe_dict.get("Name", ""))

            recipes.append(recipe_dict)

        return {
            "recipes": recipes,
            "suggestions": suggestions[:10],
            "total_found": len(recipes)
        }

    except Exception as e:
        logger.error(f"Failed to search recipes: {e}")
        raise HTTPException(status_code=500, detail="Failed to search recipes")

class RecipeRequest(BaseModel):
    recipe_name: str

@app.post("/api/recipes")
async def get_recipe_details(request: RecipeRequest = Body(...)):
    """Get detailed information for a specific recipe from Firestore"""
    try:
        recipe_name = request.recipe_name.strip().lower()

        # Query Firestore (case-insensitive match using lowercase field)
        docs = (
            db.collection("recipes-data")
            .where("NameLower", "==", recipe_name)  # need pre-stored lowercase field
            .limit(1)
            .stream()
        )

        recipe_doc = None
        for doc in docs:
            recipe_doc = doc.to_dict()
            break

        if not recipe_doc:
            raise HTTPException(status_code=404, detail="Recipe not found")

        # Parse list-like fields
        recipe_doc["RecipeIngredientParts"] = parse_listish(recipe_doc.get("RecipeIngredientParts", []))
        recipe_doc["RecipeInstructions"] = parse_listish(recipe_doc.get("RecipeInstructions", []))

        # Get images
        recipe_doc["Images"] = get_images_links(recipe_doc.get("Name", ""))

        # Add YouTube link
        recipe_name_clean = recipe_doc.get("Name", "").replace(" ", "+")
        recipe_doc["YouTubeSearchLink"] = f"https://www.youtube.com/results?search_query={recipe_name_clean}+recipe&hl=en"

        # Clean up string fields
        for field in ["Name", "CookTime", "PrepTime", "TotalTime"]:
            val = recipe_doc.get(field)
            if not val or (isinstance(val, float) and pd.isna(val)):
                recipe_doc[field] = ""
            else:
                recipe_doc[field] = str(val)

        # Ensure numeric fields
        for field in NUTRITION_COLS:
            val = recipe_doc.get(field)
            if not val or (isinstance(val, float) and pd.isna(val)):
                recipe_doc[field] = 0.0
            else:
                recipe_doc[field] = float(val)

        return clean_nan_values(recipe_doc)

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get recipe details: {e}")
        raise HTTPException(status_code=500, detail="Failed to get recipe details")

@app.post("/api/recipes/search-by-ingredients")
async def search_recipes_by_ingredients(ingredients: List[str], limit: int = 50, fetch_images_top_k: int = 0):
    """
    Search recipes containing any of the given ingredients in Firestore.
    """
    if not ingredients:
        return {"recipes": [], "total_found": 0}

    try:
        # Normalize search terms
        terms = [t.strip().lower() for t in ingredients if isinstance(t, str) and t.strip()]
        if not terms:
            return {"recipes": [], "total_found": 0}

        pattern = "|".join(re.escape(t) for t in terms)

        batch_size = 500
        last_doc = None
        matched = []

        while len(matched) < limit:
            query = db.collection("recipes-data").limit(batch_size)
            if last_doc:
                query = query.start_after(last_doc)
            batch = list(query.stream())
            if not batch:
                break

            for doc in batch:
                data = doc.to_dict()
                ing_text = str(data.get("RecipeIngredientParts", "")).lower()
                if re.search(pattern, ing_text):
                    matched.append(data)
                    if len(matched) >= limit:
                        break

            last_doc = batch[-1]

        total_found = len(matched)
        out = []
        for row in matched:
            recipe_dict = row.copy()

            # Ensure list fields
            recipe_dict["RecipeIngredientParts"] = row.get("RecipeIngredientParts", [])
            recipe_dict["RecipeInstructions"] = parse_listish(row.get("RecipeInstructions", []))

            name = recipe_dict.get("Name") or ""
            recipe_dict["YouTubeSearchLink"] = f"https://www.youtube.com/results?search_query={name.replace(' ', '+')}+recipe+cooking" if name else ""

            # String fields
            for field in ["Name", "CookTime", "PrepTime", "TotalTime"]:
                v = recipe_dict.get(field)
                recipe_dict[field] = "" if v is None else str(v)

            # Nutrition fields
            for field in NUTRITION_COLS:
                v = recipe_dict.get(field)
                recipe_dict[field] = 0.0 if v is None else float(v)

            # Images
            recipe_dict["Images"] = get_images_links(name)

            # Clean NaNs
            recipe_dict = clean_nan_values(recipe_dict)
            out.append(recipe_dict)

        # Optionally fetch images only for top K
        if fetch_images_top_k and out:
            top_k = min(fetch_images_top_k, len(out), 10)
            for i in range(top_k):
                try:
                    nm = out[i].get("Name") or ""
                    out[i]["Images"] = get_images_links(nm) if nm else None
                except Exception as e:
                    out[i]["Images"] = None

        return {"recipes": out, "total_found": total_found}

    except Exception as e:
        logger.error(f"Failed to search recipes by ingredients: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to search recipes by ingredients: {str(e)}")



@app.get("/api/ingredients/suggestions")
async def get_ingredient_suggestions(q: str = Query("", description="Search query for ingredients")):
    """Get ingredient suggestions based on search query"""
    try:
        if not q.strip():
            return {"suggestions": []}
        
        # Get all recipes from the dataset
        df = recommender.dataset.copy()
        
        # Extract all unique ingredients
        all_ingredients = set()
        for _, row in df.iterrows():
            ingredients = parse_listish(row.get("RecipeIngredientParts", []))
            for ingredient in ingredients:
                # Clean and normalize ingredient names
                cleaned = ingredient.strip().lower()
                if cleaned:
                    all_ingredients.add(cleaned)
        
        # Filter ingredients that match the search query
        search_term = q.lower().strip()
        matching_ingredients = [
            ing for ing in all_ingredients 
            if search_term in ing
        ]
        
        # Sort and limit results
        matching_ingredients.sort()
        suggestions = matching_ingredients[:20]  # Limit to 20 suggestions
        
        return {"suggestions": suggestions}
        
    except Exception as e:
        logger.error(f"Failed to get ingredient suggestions: {e}")
        raise HTTPException(status_code=500, detail="Failed to get ingredient suggestions")
    

def safe_float(x, default=0.0):
    try:
        if x is None:
            return float(default)
        if isinstance(x, (int, float)):
            return float(x)
        s = str(x).strip()
        if s == "" or s.lower() == "nan":
            return float(default)
        return float(s)
    except Exception:
        return float(default)

def parse_date_any(v):
    """Return a timezone-aware datetime for ISO strings or Firestore Timestamps; None if unknown."""
    if v is None:
        return None
    if isinstance(v, datetime):
        # Assume tz-naive is local; make it UTC-aware for consistency
        return v if v.tzinfo else v.replace(tzinfo=timezone.utc)
    s = str(v)
    try:
        # supports 'YYYY-MM-DD' or full ISO; add UTC if naive
        dt = datetime.fromisoformat(s)
        return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
    except Exception:
        # Handle trailing 'Z'
        try:
            if s.endswith("Z"):
                return datetime.fromisoformat(s.replace("Z", "+00:00"))
        except Exception:
            return None
    return None

def normalize_activity(level: str) -> str:
    """Map various user-provided activity strings to the keys expected by ACTIVITY_MAP."""
    if level is None:
        return ActivityLevel.moderate_active.value
    if isinstance(level, ActivityLevel):
        return level.value
    s = str(level).strip().lower().replace("_", " ")
    # Try exact match to existing keys (case-insensitive)
    for key in ACTIVITY_MAP.keys():
        if s == key.lower():
            return key
    # Common aliases
    alias = {
        "none": ActivityLevel.none.value,
        "little/no exercise": ActivityLevel.none.value,
        "light": ActivityLevel.light.value,
        "light exercise": ActivityLevel.light.value,
        "moderately active": ActivityLevel.moderate_active.value,
        "moderate": ActivityLevel.moderate_active.value,
        "moderate exercise (3-5 days/wk)": ActivityLevel.moderate_3_5.value,
        "very active (6-7 days/wk)": ActivityLevel.very_active.value,
        "very active": ActivityLevel.very_active.value,
        "extra active": ActivityLevel.extra_active.value,
    }
    return alias.get(s, ActivityLevel.moderate_active.value)

@app.get("/api/analytics/{uid}")
async def get_user_analytics(uid: str, token_data: dict = Depends(auth_service.verify_token)):
    """Get comprehensive analytics data for the user"""
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")

    token_uid = token_data.get("sub") or token_data.get("uid")
    if token_uid != uid:
        raise HTTPException(status_code=403, detail="Access denied")

    try:
        # ---------- User profile ----------
        user_doc = db.collection("users").document(uid).get()
        if not user_doc.exists:
            raise HTTPException(status_code=404, detail="User profile not found")
        user_profile = user_doc.to_dict()

        # ---------- Date window (last 30 days) ----------
        now_utc = datetime.now(timezone.utc)
        thirty_days_ago_dt = now_utc - timedelta(days=30)
        thirty_days_ago_str = thirty_days_ago_dt.date().isoformat()  # for string-stored dates

        # ---------- Tracking (prefer FieldFilter) ----------
        # If your 'date' field is a Firestore Timestamp, use thirty_days_ago_dt; if it's a string, use thirty_days_ago_str.
        # Here we assume STRING dates "YYYY-MM-DD" as in your current code.
        tracking_query = (
            db.collection("diet_plan_tracking")
              .where(filter=FieldFilter("uid", "==", uid))
              .where(filter=FieldFilter("date", ">=", thirty_days_ago_str))
              .order_by("date")
        )
        tracking_docs = list(tracking_query.stream())

        # ---------- Plans ----------
        plans_query = (
            db.collection("diet_plan_selections")
              .where(filter=FieldFilter("uid", "==", uid))
              .order_by("selected_at")
        )
        plans_docs = list(plans_query.stream())

        # ---------- Aggregate tracking ----------
        daily_data = []
        totals = {"cal": 0.0, "prot": 0.0, "carb": 0.0, "fat": 0.0, "fiber": 0.0, "completion": 0.0}
        completed_days = 0

        for doc in tracking_docs:
            data = doc.to_dict() or {}
            # Normalize date to ISO for consistency in the API response
            dtd = parse_date_any(data.get("date"))
            data["date"] = (dtd.date().isoformat() if dtd else str(data.get("date", "")))
            daily_data.append(data)

            totals["cal"] += safe_float(data.get("calories_consumed", 0))
            totals["prot"] += safe_float(data.get("protein_consumed", 0))
            totals["carb"] += safe_float(data.get("carbs_consumed", 0))
            totals["fat"] += safe_float(data.get("fat_consumed", 0))
            totals["fiber"] += safe_float(data.get("fiber_consumed", 0))

            c = safe_float(data.get("completion_percentage", 0))
            totals["completion"] += c
            if c >= 50:
                completed_days += 1

        days_count = max(1, len(daily_data))
        avg_calories = totals["cal"] / days_count
        avg_protein = totals["prot"] / days_count
        avg_carbs   = totals["carb"] / days_count
        avg_fat     = totals["fat"] / days_count
        avg_fiber   = totals["fiber"] / days_count
        avg_completion = totals["completion"] / days_count

        # ---------- BMI & targets ----------
        weight = safe_float(user_profile.get("weight", 70))
        height = safe_float(user_profile.get("height", 170))
        age    = int(safe_float(user_profile.get("age", 25)))
        gender = str(user_profile.get("gender", "male"))

        bmi = calc_bmi(weight, height)
        bmi_cat = bmi_category(bmi)  # use the public one

        # FIX: correct argument order for BMR (gender, weight, height, age)
        bmr = mifflin_st_jeor_bmr(gender, weight, height, age)

        # Normalize activity and compute multiplier
        act_str = normalize_activity(user_profile.get("activity_level", ActivityLevel.moderate_active.value))
        daily_target = bmr * activity_multiplier(act_str)

        # ---------- Weekly trends ----------
        weekly_trends = {}
        for data in daily_data:
            dt = parse_date_any(data["date"])
            if not dt:
                continue
            date_obj = dt.date()
            week_start = date_obj - timedelta(days=date_obj.weekday())
            key = week_start.isoformat()
            w = weekly_trends.setdefault(key, {
                "week_start": key, "calories": 0.0, "protein": 0.0, "carbs": 0.0, "fat": 0.0,
                "fiber": 0.0, "completion": 0.0, "days": 0
            })
            w["calories"] += safe_float(data.get("calories_consumed", 0))
            w["protein"]  += safe_float(data.get("protein_consumed", 0))
            w["carbs"]    += safe_float(data.get("carbs_consumed", 0))
            w["fat"]      += safe_float(data.get("fat_consumed", 0))
            w["fiber"]    += safe_float(data.get("fiber_consumed", 0))
            w["completion"] += safe_float(data.get("completion_percentage", 0))
            w["days"] += 1

        weekly_data = []
        for w in sorted(weekly_trends.values(), key=lambda x: x["week_start"]):
            d = max(1, w["days"])
            weekly_data.append({
                "week_start": w["week_start"],
                "avg_calories": w["calories"] / d,
                "avg_protein":  w["protein"]  / d,
                "avg_carbs":    w["carbs"]    / d,
                "avg_fat":      w["fat"]      / d,
                "avg_fiber":    w["fiber"]    / d,
                "avg_completion": w["completion"] / d,
                "days_tracked": d
            })

        # ---------- Streaks ----------
        # Sort by date descending
        sorted_daily = sorted(
            daily_data, key=lambda x: parse_date_any(x["date"]) or datetime.min.replace(tzinfo=timezone.utc), reverse=True
        )
        current_streak = 0
        for data in sorted_daily:
            if safe_float(data.get("completion_percentage", 0)) >= 50:
                current_streak += 1
            else:
                break

        best_streak = 0
        tmp = 0
        for data in sorted(daily_data, key=lambda x: parse_date_any(x["date"]) or datetime.min.replace(tzinfo=timezone.utc)):
            if safe_float(data.get("completion_percentage", 0)) >= 50:
                tmp += 1
                best_streak = max(best_streak, tmp)
            else:
                tmp = 0

        # ---------- Plans ----------
        total_plans = len(plans_docs)
        active_plans = sum(1 for p in plans_docs if (p.to_dict() or {}).get("is_active", False))

        # ---------- Macro distribution ----------
        total_macro_cal = (avg_protein * 4.0) + (avg_carbs * 4.0) + (avg_fat * 9.0)
        if total_macro_cal > 0:
            nutrition_distribution = {
                "protein": (avg_protein * 4.0 / total_macro_cal) * 100.0,
                "carbs":   (avg_carbs   * 4.0 / total_macro_cal) * 100.0,
                "fat":     (avg_fat     * 9.0 / total_macro_cal) * 100.0,
            }
        else:
            nutrition_distribution = {"protein": 0.0, "carbs": 0.0, "fat": 0.0}

        # ---------- Response ----------
        return {
            "uid": uid,
            "user_profile": {
                "bmi": round(bmi, 1),
                "bmi_category": bmi_cat,
                "daily_calorie_target": round(daily_target),
                "weight": weight,
                "height": height,
                "age": age,
                "gender": gender,
                "activity_level": act_str,
            },
            "summary_stats": {
                "total_days_tracked": len(daily_data),
                "completed_days": completed_days,
                "avg_daily_calories": round(avg_calories),
                "avg_completion_rate": round(avg_completion, 1),
                "current_streak": current_streak,
                "best_streak": best_streak,
                "total_plans_used": total_plans,
                "active_plans": active_plans
            },
            "nutrition_averages": {
                "calories": round(avg_calories),
                "protein": round(avg_protein, 1),
                "carbs": round(avg_carbs, 1),
                "fat": round(avg_fat, 1),
                "fiber": round(avg_fiber, 1)
            },
            "nutrition_distribution": nutrition_distribution,
            "daily_data": sorted_daily[:14],          # last 14 days (already desc)
            "weekly_trends": weekly_data[-8:],        # last 8 weeks
            "goal_progress": {
                "calorie_adherence": round((avg_calories / daily_target * 100.0), 1) if daily_target > 0 else 0.0,
                "completion_trend": round(avg_completion, 1),
                "consistency_score": round((completed_days / max(1, len(daily_data)) * 100.0), 1)
            }
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get analytics: {e}")
        raise HTTPException(status_code=500, detail="Failed to get analytics data")

@app.post("/api/recipe-ratings")
async def submit_recipe_rating(payload: RecipeRatingIn, token_data: dict = Depends(auth_service.verify_token)):
    if not db:
        raise HTTPException(status_code=500, detail="Database not available")

    token_uid = token_data.get("sub") or token_data.get("uid")
    user_doc = db.collection("users").document(token_uid).get()

    if not user_doc.exists:
        raise HTTPException(status_code=404, detail="User not found")

    user_data = user_doc.to_dict()

    # Verify access
    if token_uid != user_doc.id:
        raise HTTPException(status_code=403, detail="Access denied")

    try:
        # Save rating in Firestore
        doc = {
            "user_id": user_doc.id,
            "user_email": user_data.get("email"),
            "recipe_id": payload.recipe_name,
            "recipe_name": payload.recipe_name,
            "rating": int(payload.rating),
            "created_at": firestore.SERVER_TIMESTAMP,
        }
        db.collection("recipe_ratings").add(doc)

        # Update local recommender feedback (non-critical)
        try:
            recommender.record_star_rating(user_doc.id, payload.recipe_name, int(payload.rating))
        except Exception as e:
            return {
                "ok": True,
                "message": "Rating saved (feedback file update had a warning).",
                "detail": str(e),
            }

        return {"message": "Recipe rating saved successfully"}

    except Exception as e:
        logger.error(f"Failed to save recipe rating: {e}")
        raise HTTPException(status_code=500, detail="Failed to save recipe rating")

    
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
