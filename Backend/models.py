from pydantic import BaseModel, EmailStr, conint
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional

from model import (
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

class UserSignupData(BaseModel):
    uid: str
    email: EmailStr
    first_name: str
    last_name: str
    age: int
    weight: float
    height: int
    gender: str
    food_preference: Optional[str]
    fitness_goal: Optional[str]
    activity_level: Optional[str]
    health_conditions: Optional[List[str]]
    other_health_conditions: Optional[str] = None

class UserLoginData(BaseModel):
    email: EmailStr
    password: str

class UserProfile(BaseModel):
    uid: str
    email: str
    first_name: str
    last_name: str
    age: int
    weight: float
    height: int
    gender: str
    food_preference: Optional[str]
    fitness_goal: Optional[str]
    activity_level: Optional[str]
    health_conditions: Optional[List[str]]
    other_health_conditions: Optional[str] = None
    profile_image: Optional[str] = None
    created_at: str
    updated_at: str

class UserSettings(BaseModel):
    uid: str
    email_notifications: bool = True
    push_notifications: bool = True
    meal_reminders: bool = True
    hydration_reminders: bool = True
    weekly_reports: bool = True
    data_sharing: bool = False
    analytics_tracking: bool = True
    language: str = "en"
    theme: str = "system"

class UserProfileForModel(BaseModel):
    user_id: Optional[str] = None
    age: int
    gender: str
    height: float  # cm
    weight: float  # kg
    food_preferences: Optional[FoodPref] = None
    fitness_goal: Optional[FitnessGoal] = None
    activity_level: Optional[ActivityLevel] = ActivityLevel.moderate_active
    health_conditions: Optional[List[str]] = None

class RecommendIn(BaseModel):
    user_profile: UserProfileForModel
    meals_per_day: int = Field(default=3, ge=3, le=5)
    k: int = Field(default=5, ge=1, le=20)

class Recipe(BaseModel):
    Name: str
    CookTime: str
    PrepTime: str
    TotalTime: str
    RecipeIngredientParts: List[str]
    Calories: float
    FatContent: float
    SaturatedFatContent: float
    CholesterolContent: float
    SodiumContent: float
    CarbohydrateContent: float
    FiberContent: float
    SugarContent: float
    ProteinContent: float
    RecipeInstructions: List[str]
    Images: str
    why:Optional[list[str]] = None  

class MealRecommendations(BaseModel):
    meal: str
    recipes: List[Recipe]

class RecommendOut(BaseModel):
    bmi: float
    bmi_category: str
    daily_calories_target: float
    meal_splits: Dict[str, float]
    recommendations: List[MealRecommendations]
    user_cluster: Optional[int] = None

class TrainIn(BaseModel):
    recipes_path: str = "Data/recipes.csv"
    users_path: Optional[str] = None
    clusters: int = 8
    artifacts_dir: str = "artifacts"
    min_df: int = 5

class TrainOut(BaseModel):
    message: str
    manifest_path: str
    details: Dict[str, Any]

class PlanDay(BaseModel):
    day: int
    target_calories: float
    meals: List[Dict[str, Any]]  # {"meal": "...", "recipe": {Recipe...} | None}

class Plan7DOut(BaseModel):
    daily_calories_target: float
    meal_splits: Dict[str, float]
    days: List[PlanDay]
    user_cluster: Optional[int] = None

class DietPlanSelection(BaseModel):
    uid: str
    plan_id: str
    selected_at: str
    is_active: bool = True
    plan_data: Dict[str, Any]  # Store the 7-day plan data
    start_date: str
    end_date: str

class DietPlanTracking(BaseModel):
    uid: str
    plan_id: str
    day: int
    date: str
    meals_completed: List[str] = []  # List of meal names completed
    total_meals: int
    completion_percentage: float
    calories_consumed: float = 0.0
    target_calories: float
    protein_consumed: float = 0.0
    carbs_consumed: float = 0.0
    fat_consumed: float = 0.0
    fiber_consumed: float = 0.0
    target_protein: float = 0.0
    target_carbs: float = 0.0
    target_fat: float = 0.0
    target_fiber: float = 0.0

class DashboardSummary(BaseModel):
    uid: str
    current_plan: Optional[DietPlanSelection] = None
    today_recommendation: Optional[RecommendOut] = None
    today_progress: Optional[DietPlanTracking] = None
    weekly_progress: List[DietPlanTracking] = []
    streak_days: int = 0

class SelectPlanRequest(BaseModel):
    plan_data: Dict[str, Any]
    start_date: str

class MealCompletionRequest(BaseModel):
    meal_name: str
    calories_consumed: float = 0.0
    protein_consumed: float = 0.0
    carbs_consumed: float = 0.0
    fat_consumed: float = 0.0
    fiber_consumed: float = 0.0

class RemoveMealRequest(BaseModel):
    meal_name: str
    calories_removed: float = 0.0
    protein_removed: float = 0.0
    carbs_removed: float = 0.0
    fat_removed: float = 0.0
    fiber_removed: float = 0.0

class RecipeRatingIn(BaseModel):
    recipe_name: str = Field(..., min_length=1)
    rating: conint(ge=1, le=5)  # 1..5