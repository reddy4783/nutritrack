


import os
from typing import List
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from models import (
    RecommendIn,
    RecommendOut,
    MealRecommendations,
    Recipe,
    User,
    UserProfile,
    DashboardSummary,
    DietPlanSelection,
    DietPlanTracking,
    Plan7DOut,
    PlanDay,
    UserProfileForModel,
    DietPlanSelection,
    DietPlanTracking,
)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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

recommender = DietRecommender(recipes_path="Data/recipes.csv", artifacts_dir="artifacts")

def bmi_category(bmi: float) -> str:
    return _bmi_category(bmi)

@app.on_event("startup")
def startup_event():
    print("Checking recommender artifacts...")
    artifacts_dir = "artifacts"

    # Skip if folder exists and not empty
    if os.path.isdir(artifacts_dir) and os.listdir(artifacts_dir):
        print("Artifacts already exist. Skipping training.")
        return

    print("Training recommender model...")
    try:
        os.makedirs(artifacts_dir, exist_ok=True)  
        manifest = recommender.train_all(
            recipes_path="Data/recipes.csv",
            users_path="Data/users.csv",
            n_clusters=8,
            artifacts_dir=artifacts_dir,
            min_df=5,
        )
        print("Training finished.")
    except Exception as e:
        print("Training failed:", e)

@app.post("/recommend", response_model=RecommendOut)
def recommend_endpoint(body: RecommendIn):
    try:
        user = body.user_profile.model_dump()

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