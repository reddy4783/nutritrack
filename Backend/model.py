# model.py
import os
import re
import ast
import json
import time
import inspect
from enum import Enum
from pathlib import Path
from typing import Optional, List, Dict, Any, Set

import numpy as np
import pandas as pd
import joblib

# ML
from sklearn.base import BaseEstimator, TransformerMixin, ClassifierMixin
from sklearn.preprocessing import StandardScaler, OneHotEncoder, LabelEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.cluster import KMeans
from sklearn.neighbors import NearestNeighbors
from sklearn.utils.class_weight import compute_sample_weight
from sklearn.model_selection import train_test_split, StratifiedShuffleSplit

# Optional helper for images (you can stub this if not available)
try:
    from find_image import get_images_links
except Exception:
    def get_images_links(name: str) -> List[str]:
        return []

# =========================
# Option sets
# =========================
class FoodPref(str, Enum):
    vegetarian = "Vegetarian"
    vegan = "Vegan"
    non_vegetarian = "Non-Vegetarian"
    pescatarian = "Pescatarian"
    keto = "Keto"
    paleo = "Paleo"
    mediterranean = "Mediterranean"
    gluten_free = "Gluten-Free"


class FitnessGoal(str, Enum):
    weight_loss = "Weight Loss"
    weight_gain = "Weight Gain"
    maintenance = "Maintenance"
    muscle_gain = "Muscle Gain"
    fat_loss = "Fat Loss"
    athletic = "Athletic Performance"
    general_health = "General Health"


class ActivityLevel(str, Enum):
    none = "Little/no exercise"
    light = "Light exercise"
    moderate_active = "Moderately Active"
    moderate_3_5 = "Moderate exercise (3-5 days/wk)"
    very_active = "Very active (6-7 days/wk)"
    extra_active = "Extra active (very active & physical job)"


HEALTH_OPTIONS: Set[str] = {
    "diabetes",
    "highBloodPressure",
    "bloodSugarIssues",
    "heartDisease",
    "highCholesterol",
    "thyroidDisorder",
    "pcos",
    "obesity",
    "osteoporosis",
    "digestiveIssues",
    "lactoseIntolerance",
    "foodAllergies",
    "celiacDisease",
    "anemia",
    "kidneyDisease",
    "liverDisease",
}

# =========================
# Constants / Columns
# =========================
ACTIVITY_MAP = {
    ActivityLevel.none.value: 1.2,
    ActivityLevel.light.value: 1.375,
    ActivityLevel.moderate_active.value: 1.55,
    ActivityLevel.moderate_3_5.value: 1.55,
    ActivityLevel.very_active.value: 1.725,
    ActivityLevel.extra_active.value: 1.9,
}

# Suggested meal times (24h format)
MEAL_TIMES = {
    "breakfast": "08:00",
    "morning snack": "10:30",
    "lunch": "13:00",
    "afternoon snack": "16:00",
    "dinner": "19:00",
}

NUTRITION_COLS = [
    "Calories", "FatContent", "SaturatedFatContent", "CholesterolContent", "SodiumContent",
    "CarbohydrateContent", "FiberContent", "SugarContent", "ProteinContent"
]

# Ingredient keyword sets (lowercase)
MEATS = {"beef", "pork", "ham", "bacon", "chicken", "turkey", "lamb", "veal"}
FISH = {"fish", "salmon", "tuna", "shrimp", "prawn", "anchovy", "sardine", "mackerel", "cod", "trout"}
DAIRY = {"milk", "butter", "cheese", "yogurt", "cream", "ghee", "whey", "casein"}
EGG = {"egg", "eggs"}
HONEY = {"honey"}
GELATIN = {"gelatin"}
GLUTEN_GRAINS = {"wheat", "barley", "rye", "spelt", "farro", "semolina", "bulgur", "seitan", "couscous"}
LEGUMES = {"beans", "lentil", "lentils", "chickpea", "peas", "peanut", "soy", "edamame", "soybean", "tofu", "tempeh"}

# =========================
# Utilities
# =========================
def parse_listish(value) -> list:
    if value is None or (isinstance(value, float) and np.isnan(value)):
        return []
    if isinstance(value, list):
        return [str(x).strip() for x in value if str(x).strip()]
    s = str(value).strip()
    if not s:
        return []
    quoted = re.findall(r'"([^"]+)"', s)
    if quoted:
        return [x.strip() for x in quoted if x.strip()]
    try:
        lit = ast.literal_eval(s)
        if isinstance(lit, list):
            return [str(x).strip() for x in lit if x.strip()]
    except Exception:
        pass
    return [part.strip() for part in s.split(",") if part.strip()]


def calc_bmi(weight_kg: float, height_cm: float) -> float:
    if height_cm <= 0:
        return 0.0
    return round(weight_kg / ((height_cm / 100.0) ** 2), 2)


def bmi_category(bmi: float) -> str:
    if bmi < 18.5:
        return "Underweight"
    elif bmi < 25:
        return "Normal"
    elif bmi < 30:
        return "Overweight"
    else:
        return "Obesity"


def mifflin_st_jeor_bmr(gender: str, weight_kg: float, height_cm: float, age: int) -> float:
    if str(gender).lower().startswith("m"):
        return 10 * weight_kg + 6.25 * height_cm - 5 * age + 5
    else:
        return 10 * weight_kg + 6.25 * height_cm - 5 * age - 161


def activity_multiplier(level: str) -> float:
    return ACTIVITY_MAP.get(level, 1.55)


def default_meal_split(n_meals: int) -> Dict[str, float]:
    if n_meals == 3:
        return {"breakfast": 0.35, "lunch": 0.40, "dinner": 0.25}
    elif n_meals == 4:
        return {"breakfast": 0.30, "morning snack": 0.05, "lunch": 0.40, "dinner": 0.25}
    else:
        return {"breakfast": 0.30, "morning snack": 0.05, "lunch": 0.40, "afternoon snack": 0.05, "dinner": 0.20}


def goal_heuristic(bmi: float, activity_level: str) -> str:
    a = (activity_level or "").lower()
    if "very" in a or "extra" in a:
        return FitnessGoal.athletic.value
    if bmi < 18.5:
        return FitnessGoal.muscle_gain.value
    if bmi < 25:
        return FitnessGoal.maintenance.value
    return FitnessGoal.weight_loss.value


def _coerce_time_strings(record: Dict[str, Any]) -> None:
    for field in ["Name", "CookTime", "PrepTime", "TotalTime"]:
        val = record.get(field)
        if val is None or (isinstance(val, float) and np.isnan(val)):
            record[field] = ""
        else:
            record[field] = str(val)


def _ingredients_text(row: pd.Series) -> str:
    parts = parse_listish(row.get("RecipeIngredientParts", []))
    return " ".join(parts).lower()


def _num(x, default=0.0) -> float:
    try:
        return float(x)
    except Exception:
        return float(default)

# =========================
# Feature builder for goal model
# =========================
class FeatureBuilder(BaseEstimator, TransformerMixin):
    """Adds BMI/TDEE + engineered features from: age, gender, height, weight, activity_level."""
    def fit(self, X, y=None):
        return self

    def transform(self, X):
        df = pd.DataFrame(X).copy()
        df.columns = [str(c).strip().lower() for c in df.columns]

        for c in ["age", "height", "weight"]:
            if c in df.columns:
                df[c] = pd.to_numeric(df[c], errors="coerce")

        if "gender" not in df.columns: df["gender"] = "Male"
        if "activity_level" not in df.columns: df["activity_level"] = ActivityLevel.moderate_active.value

        def _row_bmi(r):
            try:
                return calc_bmi(float(r.get("weight", 0.0)), float(r.get("height", 0.0)))
            except Exception:
                return 0.0

        def _row_tdee(r):
            try:
                bmr = mifflin_st_jeor_bmr(str(r.get("gender","")), float(r.get("weight",0.0)),
                                          float(r.get("height",0.0)), int(r.get("age",0) or 0))
                return bmr * activity_multiplier(str(r.get("activity_level","")))
            except Exception:
                return 0.0

        df["BMI"]  = df.apply(_row_bmi, axis=1)
        df["TDEE"] = df.apply(_row_tdee, axis=1)

        # Engineered categoricals
        df["BMI_cat"] = df["BMI"].apply(bmi_category)
        bins = [0, 18, 25, 35, 45, 55, 70, 200]
        labels = ["<18", "18-24", "25-34", "35-44", "45-54", "55-69", "70+"]
        df["age_bin"] = pd.cut(df["age"].fillna(0), bins=bins, labels=labels, include_lowest=True).astype(str)

        return df[["age","gender","height","weight","activity_level","BMI","TDEE","BMI_cat","age_bin"]]

# =========================
# Training helpers
# =========================
def _enhanced_goal_from_features(bmi: float, activity_level: str) -> str:
    """Richer fallback labeler used ONLY to create training labels when 'goal' is missing."""
    a = (activity_level or "").lower()
    if "very" in a or "extra" in a:
        return FitnessGoal.athletic.value
    if bmi < 18.5:
        return FitnessGoal.muscle_gain.value
    if bmi < 23.0:
        return FitnessGoal.maintenance.value
    if bmi < 27.0:
        return FitnessGoal.fat_loss.value
    return FitnessGoal.weight_loss.value


def make_ohe():
    # sklearn >= 1.2 uses 'sparse_output'; <= 1.3 sometimes still expects 'sparse'
    try:
        return OneHotEncoder(handle_unknown="ignore", sparse_output=False)
    except TypeError:
        return OneHotEncoder(handle_unknown="ignore", sparse=False)


def train_user_kmeans(users: pd.DataFrame, artifacts: Path, n_clusters: int = 8, random_state: int = 42) -> dict:
    users = users.copy()
    rename_map = {}
    for col in list(users.columns):
        lc = col.lower().strip()
        if lc in ("sex", "gender"): rename_map[col] = "gender"
        elif lc in ("height_cm", "height"): rename_map[col] = "height"
        elif lc in ("weight_kg", "weight"): rename_map[col] = "weight"
        elif lc in ("activity", "activity_level"): rename_map[col] = "activity_level"
        elif lc == "age": rename_map[col] = "age"
    if rename_map:
        users = users.rename(columns=rename_map)
    for need in ["age", "gender", "height", "weight", "activity_level"]:
        if need not in users.columns:
            users[need] = np.nan

    users["BMI"] = users.apply(lambda r: calc_bmi(r.get("weight", 0.0), r.get("height", 0.0)), axis=1)
    users["BMR"] = users.apply(lambda r: mifflin_st_jeor_bmr(str(r.get("gender", "")), float(r.get("weight", 0.0)),
                                                             float(r.get("height", 0.0)),
                                                             int(r.get("age", 0) if pd.notnull(r.get("age", np.nan)) else 0)), axis=1)
    users["TDEE"] = users.apply(lambda r: r["BMR"] * activity_multiplier(str(r.get("activity_level", ""))), axis=1)

    users["gender_num"] = users["gender"].astype(str).str.lower().str[0].map({"m": 1, "f": 0}).fillna(0)
    users["activity_num"] = users["activity_level"].map(ACTIVITY_MAP).fillna(1.55)

    feat_cols = ["age", "height", "weight", "BMI", "TDEE", "gender_num", "activity_num"]
    X = users[feat_cols].fillna(users[feat_cols].median())

    scaler = StandardScaler().fit(X)
    Xs = scaler.transform(X)
    kmeans = KMeans(n_clusters=n_clusters, random_state=random_state, n_init=10).fit(Xs)

    joblib.dump(scaler, artifacts / "user_kmeans.scaler.joblib")
    joblib.dump(kmeans, artifacts / "user_kmeans.model.joblib")

    meta = {
        "artifact_scaler": str(artifacts / "user_kmeans.scaler.joblib"),
        "artifact_model": str(artifacts / "user_kmeans.model.joblib"),
        "n_rows": int(len(users)),
        "n_clusters": int(n_clusters),
        "feat_cols": feat_cols,
    }
    with open(artifacts / "user_kmeans.meta.json", "w") as f:
        json.dump(meta, f, indent=2)
    return meta

# =========================
# Data cleaning
# =========================
def clean_recipes_df(df: pd.DataFrame) -> pd.DataFrame:
    out = df.copy()
    for c in NUTRITION_COLS:
        if c not in out.columns:
            out[c] = np.nan
    out[NUTRITION_COLS] = out[NUTRITION_COLS].apply(pd.to_numeric, errors="coerce")
    out[NUTRITION_COLS] = out[NUTRITION_COLS].fillna(out[NUTRITION_COLS].median())

    for col in ["Name", "CookTime", "PrepTime", "TotalTime"]:
        if col in out.columns:
            out[col] = out[col].astype(str).replace("nan", "")

    if "RecipeIngredientParts" in out.columns:
        out["RecipeIngredientParts"] = out["RecipeIngredientParts"].apply(parse_listish)
    if "RecipeInstructions" in out.columns:
        out["RecipeInstructions"] = out["RecipeInstructions"].apply(parse_listish)

    if "Name" in out.columns:
        out = out.drop_duplicates(subset=["Name"]).reset_index(drop=True)
    return out

# =========================
# Recipe artifacts
# =========================
def train_recipe_models(recipes: pd.DataFrame, artifacts: Path, min_df: int = 5) -> dict:
    df = clean_recipes_df(recipes.copy())

    nut_scaler = StandardScaler().fit(df[NUTRITION_COLS].to_numpy())
    joblib.dump(nut_scaler, artifacts / "recipe_nutrition.scaler.joblib")

    df_out = df.reset_index().rename(columns={"index": "row_id"})
    for col in ["Name", "CookTime", "PrepTime", "TotalTime"]:
        if col in df_out.columns:
            df_out[col] = df_out[col].astype(str).replace("nan", "")
    df_out.to_parquet(artifacts / "recipes_lookup.parquet", index=False)

    meta = {
        "nutrition_scaler": str(artifacts / "recipe_nutrition.scaler.joblib"),
        "lookup_table": str(artifacts / "recipes_lookup.parquet"),
        "n_recipes": int(len(df)),
        "min_df": int(min_df),
    }
    with open(artifacts / "recipes.meta.json", "w") as f:
        json.dump(meta, f, indent=2)
    return meta

# =========================
# Goal classifier (XGBoost) — VERSION-SAFE
# =========================
class GoalXGBModel(BaseEstimator, ClassifierMixin):
    """
    Wraps: preproc Pipeline (FeatureBuilder + OHE) + fitted XGBClassifier + LabelEncoder.
    Provides predict(X_df) with string labels and predict_proba().
    """
    def __init__(self, preproc, xgb_model, label_encoder):
        self.preproc = preproc
        self.xgb = xgb_model
        self.le = label_encoder
        self.classes_ = self.le.classes_

    def predict(self, X):
        Xt = self.preproc.transform(pd.DataFrame(X))
        y_enc = self.xgb.predict(Xt)
        return self.le.inverse_transform(y_enc.astype(int))

    def predict_proba(self, X):
        Xt = self.preproc.transform(pd.DataFrame(X))
        return self.xgb.predict_proba(Xt)


def train_goal_classifier(
    users: pd.DataFrame,
    artifacts: Path,
    random_state: int = 42,
    test_size: float = 0.15,
    use_gpu: bool = False,
    sample_size: Optional[int] = None
) -> dict:
    """Train the goal classifier with XGBoost (works across very old 1.x and modern 2.x builds)."""
    # ---- Imports ----
    try:
        import xgboost
        from xgboost import XGBClassifier
    except Exception as e:
        raise ImportError(
            "xgboost is required. Install with `pip install xgboost>=1.6,<3`."
        ) from e

    # ------------------------
    # Preprocess users DataFrame
    # ------------------------
    users = users.copy()
    rename_map = {}
    for col in list(users.columns):
        lc = col.lower().strip()
        if lc in ("sex", "gender"): rename_map[col] = "gender"
        elif lc in ("height_cm", "height"): rename_map[col] = "height"
        elif lc in ("weight_kg", "weight"): rename_map[col] = "weight"
        elif lc in ("activity", "activity_level"): rename_map[col] = "activity_level"
        elif lc in ("goal", "fitness_goal", "target"): rename_map[col] = "goal"
        elif lc == "age": rename_map[col] = "age"
    if rename_map:
        users = users.rename(columns=rename_map)
    for need in ["age", "gender", "height", "weight", "activity_level"]:
        if need not in users.columns:
            users[need] = np.nan

    # Labels (fill with enhanced heuristic if missing / blank)
    if "goal" not in users.columns or users["goal"].isna().all() or (users["goal"].astype(str).str.strip() == "").all():
        tmp = users.copy()
        tmp["BMI"] = tmp.apply(lambda r: calc_bmi(float(r.get("weight", 0.0)), float(r.get("height", 0.0))), axis=1)
        users["goal"] = tmp.apply(
            lambda r: _enhanced_goal_from_features(r["BMI"], str(r.get("activity_level", ""))), axis=1
        )
        label_source = "enhanced_heuristic"
    else:
        mask = users["goal"].isna() | (users["goal"].astype(str).str.strip() == "")
        if mask.any():
            tmp = users.copy()
            tmp["BMI"] = tmp.apply(lambda r: calc_bmi(float(r.get("weight", 0.0)), float(r.get("height", 0.0))), axis=1)
            users.loc[mask, "goal"] = tmp.loc[mask].apply(
                lambda r: _enhanced_goal_from_features(r["BMI"], str(r.get("activity_level", ""))), axis=1
            )
        label_source = "provided+enhanced_fills"

    # Features / labels
    df = users.dropna(subset=["age", "gender", "height", "weight", "activity_level"]).copy()
    for c in ["age", "height", "weight"]:
        df[c] = pd.to_numeric(df[c], errors="coerce")
    df = df.dropna(subset=["age", "height", "weight"])

    X_raw = df[["age", "gender", "height", "weight", "activity_level"]].copy()
    y_str = df["goal"].astype(str)

    # Optional downsample
    if sample_size and len(X_raw) > sample_size:
        sss = StratifiedShuffleSplit(n_splits=1, test_size=sample_size / len(X_raw), random_state=random_state)
        _, idx = next(sss.split(X_raw, y_str))
        X_raw = X_raw.iloc[idx].reset_index(drop=True)
        y_str = y_str.iloc[idx].reset_index(drop=True)

    # Train/val split
    X_tr, X_val, y_tr, y_val = train_test_split(
        X_raw, y_str, test_size=test_size, stratify=y_str, random_state=random_state
    )

    # Preprocessing pipeline
    preproc = ColumnTransformer([
        ("cat", make_ohe(), ["gender", "activity_level", "BMI_cat", "age_bin"]),
        ("num", "passthrough", ["age", "height", "weight", "BMI", "TDEE"]),
    ])
    pre = Pipeline([("feat", FeatureBuilder()), ("prep", preproc)])

    Xtr = pre.fit_transform(X_tr, y_tr)
    Xva = pre.transform(X_val)

    # Encode labels
    le = LabelEncoder().fit(y_tr)
    ytr_enc = le.transform(y_tr)
    yva_enc = le.transform(y_val)

    sw = compute_sample_weight(class_weight="balanced", y=ytr_enc)

    # XGBoost params
    params = dict(
        objective="multi:softprob",
        num_class=len(le.classes_),
        n_estimators=600,
        max_depth=6,
        learning_rate=0.08,
        subsample=0.8,
        colsample_bytree=0.8,
        reg_lambda=1.0,
        reg_alpha=0.0,
        tree_method="gpu_hist" if use_gpu else "hist",
        eval_metric="mlogloss",
        n_jobs=-1,
        random_state=random_state,
    )
    xgb = XGBClassifier(**params)

    # ------------------------
    # Version-safe fit: try callbacks → try early_stopping_rounds → plain fit
    # ------------------------
    trained_with_es = False
    fit_sig = inspect.signature(xgb.fit)
    accepts_callbacks = "callbacks" in fit_sig.parameters
    accepts_es_rounds = "early_stopping_rounds" in fit_sig.parameters

    fit_common = dict(
        X=Xtr,
        y=ytr_enc,
        sample_weight=sw,
        eval_set=[(Xva, yva_enc)],
    )

    try:
        if accepts_callbacks:
            try:
                from xgboost.callback import EarlyStopping
                xgb.fit(**fit_common, callbacks=[EarlyStopping(rounds=50, save_best=True)])
                trained_with_es = True
            except Exception:
                # callbacks exists but callback class import mismatched; fall back
                if accepts_es_rounds:
                    xgb.fit(**fit_common, early_stopping_rounds=50)
                    trained_with_es = True
                else:
                    xgb.fit(**fit_common)
        elif accepts_es_rounds:
            xgb.fit(**fit_common, early_stopping_rounds=50)
            trained_with_es = True
        else:
            # Very old wrapper: no ES supported; do a plain fit
            xgb.fit(**fit_common)
    except TypeError:
        # If any kw is unrecognized in this build, drop to plain fit
        xgb.fit(Xtr, ytr_enc)

    # ------------------------
    # Save model + metadata
    # ------------------------
    wrapped = GoalXGBModel(preproc=pre, xgb_model=xgb, label_encoder=le)
    out_path = artifacts / "goal_dt.joblib"
    joblib.dump(wrapped, out_path)

    # best iteration attribute differs by version
    best_iter = (
        getattr(xgb, "best_iteration", None)
        if hasattr(xgb, "best_iteration")
        else getattr(xgb, "best_iteration_", None)
    )

    meta = {
        "artifact": str(out_path),
        "label_source": label_source,
        "n_rows": int(len(df)),
        "classes": list(le.classes_),
        "model": f"XGBClassifier(tree_method={params['tree_method']}, best_iter={best_iter}, n_estimators={params['n_estimators']})",
        "trained_with_early_stopping": bool(trained_with_es),
        "xgboost_version": getattr(xgboost, "__version__", "unknown"),
    }
    with open(artifacts / "goal_dt.meta.json", "w") as f:
        json.dump(meta, f, indent=2)
    return meta

# =========================
# Evaluation helper (system-level)
# =========================
def evaluate_total_model(
    users: pd.DataFrame,
    artifacts,
    sample_size: int = 20000,        # cap eval size for speed; set None to use all
    test_size: float = 0.2,          # hold-out fraction for goal classifier
    random_state: int = 42,
    topk: int = 2,                    # report top-K accuracy if model supports predict_proba
    evaluate_recommender: bool = True
) -> dict:
    """
    Evaluate trained artifacts with stronger, research-style metrics:
      - Goal classifier: stratified hold-out accuracy, macro-F1, top-K accuracy, confusion matrix
      - User clustering: silhouette, Calinski–Harabasz, Davies–Bouldin
      - Recommender: (optional) nutritional MAE/diversity/culture/latency via evaluate_recommendation_quality
    """
    from pathlib import Path
    from sklearn.model_selection import StratifiedShuffleSplit, train_test_split
    from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, silhouette_score
    # Extra clustering indices (import locally to avoid global deps)
    try:
        from sklearn.metrics import calinski_harabasz_score, davies_bouldin_score
    except Exception:
        calinski_harabasz_score = davies_bouldin_score = None

    results = {}
    art = Path(artifacts)

    goal_model_p = art / "goal_dt.joblib"
    kmeans_scaler_p = art / "user_kmeans.scaler.joblib"
    kmeans_model_p  = art / "user_kmeans.model.joblib"

    # ---- normalize user dataframe ----
    df = users.copy()
    ren = {}
    for c in list(df.columns):
        lc = str(c).lower().strip()
        if lc in ("sex", "gender"): ren[c] = "gender"
        elif lc in ("height_cm", "height"): ren[c] = "height"
        elif lc in ("weight_kg", "weight"): ren[c] = "weight"
        elif lc in ("activity", "activity_level"): ren[c] = "activity_level"
        elif lc == "age": ren[c] = "age"
        elif lc in ("goal", "fitness_goal", "target"): ren[c] = "goal"
    if ren:
        df = df.rename(columns=ren)
    for col in ["age", "height", "weight"]:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce")
    df = df.dropna(subset=["age","gender","height","weight","activity_level"]).copy()

    # ===============================
    # Goal classifier (hold-out eval)
    # ===============================
    try:
        if goal_model_p.exists():
            clf = joblib.load(goal_model_p)

            # Need labels for supervised evaluation
            if "goal" in df.columns and df["goal"].notna().any():
                df_gc = df.dropna(subset=["goal"]).copy()
                # Optional stratified downsample for speed
                if sample_size and len(df_gc) > sample_size:
                    sss = StratifiedShuffleSplit(
                        n_splits=1,
                        test_size=sample_size/len(df_gc),
                        random_state=random_state
                    )
                    _, test_idx = next(sss.split(df_gc, df_gc["goal"].astype(str)))
                    df_gc = df_gc.iloc[test_idx].copy()

                X_all = df_gc[["age","gender","height","weight","activity_level"]]
                y_all = df_gc["goal"].astype(str)

                X_tr, X_te, y_tr, y_te = train_test_split(
                    X_all, y_all, test_size=test_size, stratify=y_all, random_state=random_state
                )

                # Evaluate on hold-out
                y_pred = clf.predict(X_te)
                report = classification_report(y_te, y_pred, output_dict=True, zero_division=0)
                out = {
                    "n_train": int(len(y_tr)),
                    "n_test": int(len(y_te)),
                    "accuracy": float(accuracy_score(y_te, y_pred)),
                    "macro_f1": float(report["macro avg"]["f1-score"]),
                    "report": report
                }

                # Top-K accuracy if available
                if topk and hasattr(clf, "predict_proba"):
                    proba = clf.predict_proba(X_te)
                    classes = getattr(clf, "classes_", None)
                    if classes is not None and proba is not None:
                        classes = np.array(classes)
                        top_idx = np.argsort(proba, axis=1)[:, -min(topk, proba.shape[1]):]
                        top_labels = classes[top_idx]
                        topk_correct = sum(y_te.iloc[i] in top_labels[i] for i in range(len(y_te)))
                        out[f"top{topk}_accuracy"] = float(topk_correct / len(y_te))

                # Confusion matrix
                labels_order = sorted(y_all.unique().tolist())
                cm = confusion_matrix(y_te, y_pred, labels=labels_order)
                out["confusion_matrix"] = {
                    str(labels_order[i]): {str(labels_order[j]): int(cm[i, j]) for j in range(len(labels_order))}
                    for i in range(len(labels_order))
                }

                results["goal_classifier"] = out
            else:
                results["goal_classifier"] = {"skipped": "No 'goal' labels available for evaluation."}
        else:
            results["goal_classifier"] = {"skipped": "No goal_dt.joblib artifact found."}
    except Exception as e:
        results["goal_classifier"] = {"error": str(e)}

    # ===============================
    # User clustering
    # ===============================
    try:
        if kmeans_scaler_p.exists() and kmeans_model_p.exists():
            scaler = joblib.load(kmeans_scaler_p)
            kmeans = joblib.load(kmeans_model_p)

            def _bmi_row(r):
                return calc_bmi(float(r["weight"]), float(r["height"]))

            def _tdee_row(r):
                bmr = mifflin_st_jeor_bmr(str(r["gender"]), float(r["weight"]), float(r["height"]), int(r["age"]))
                return bmr * activity_multiplier(str(r["activity_level"]))

            dfc = df.copy()
            dfc["BMI"] = dfc.apply(_bmi_row, axis=1)
            dfc["TDEE"] = dfc.apply(_tdee_row, axis=1)
            dfc["gender_num"]  = dfc["gender"].astype(str).str.lower().str[0].map({"m":1,"f":0}).fillna(0)
            dfc["activity_num"] = dfc["activity_level"].map(ACTIVITY_MAP).fillna(1.55)

            feat_cols = ["age","height","weight","BMI","TDEE","gender_num","activity_num"]
            Xc = dfc[feat_cols].apply(pd.to_numeric, errors="coerce").dropna()
            res_cluster = {"n_samples": int(len(Xc))}
            if len(Xc) >= 2:
                Xs = scaler.transform(Xc)
                labels = kmeans.predict(Xs)
                uniq = np.unique(labels)
                if len(uniq) > 1:
                    res_cluster["silhouette_score"] = float(silhouette_score(Xs, labels))
                    if calinski_harabasz_score is not None:
                        res_cluster["calinski_harabasz"] = float(calinski_harabasz_score(Xs, labels))
                    if davies_bouldin_score is not None:
                        res_cluster["davies_bouldin"] = float(davies_bouldin_score(Xs, labels))
                else:
                    res_cluster["silhouette_score"] = float("nan")
                res_cluster["inertia"] = float(getattr(kmeans, "inertia_", float("nan")))
                res_cluster["n_clusters"] = int(len(getattr(kmeans, "cluster_centers_", [])))
            else:
                res_cluster["skipped"] = "Not enough samples for clustering metrics."
            results["user_clustering"] = res_cluster
        else:
            results["user_clustering"] = {"skipped": "No KMeans artifacts found."}
    except Exception as e:
        results["user_clustering"] = {"error": str(e)}

    # ===============================
    # Recommender (optional research eval)
    # ===============================
    try:
        if evaluate_recommender and len(df) > 0:
            sample = df.iloc[0]
            sample_user = {
                "age": int(sample["age"]),
                "gender": str(sample.get("gender","Male")),
                "height": float(sample["height"]),
                "weight": float(sample["weight"]),
                "activity_level": str(sample.get("activity_level", ActivityLevel.moderate_active.value)),
                "fitness_goal": str(df.get("goal", pd.Series([""])).iloc[0] if "goal" in df.columns else "")
            }
            rec = DietRecommender(recipes_path="Data/recipes.csv", artifacts_dir=str(art))
            # Use research-style eval if available; otherwise do a sanity check
            if hasattr(rec, "evaluate_recommendation_quality"):
                results["recommender"] = rec.evaluate_recommendation_quality(sample_user, meals_per_day=3, k=7)
            else:
                out = rec.recommend_meals(sample_user, meals_per_day=3, k=5)
                results["recommender"] = {
                    "sample_output_ok": bool(out.get("recommendations")),
                    "blocks": len(out.get("recommendations", []))
                }
        elif evaluate_recommender:
            results["recommender"] = {"skipped": "No user row to test with."}
    except Exception as e:
        results["recommender"] = {"error": str(e)}

    print("evaluation:",results)

# =========================
# Recommender
# =========================
class DietRecommender:
    def __init__(
        self,
        recipes_path: str = "Data/recipes.csv",
        artifacts_dir: str = "artifacts",
        recipes_source: str = "csv",    # "csv" or "firestore"
        db=None,                        # pass Firestore client when recipes_source="firestore"
        recipes_collection: str = "recipes-data",
        precompute_knn: bool = False    # if True, build scaler + normalized matrix once
    ):
        self.artifacts_dir = artifacts_dir
        Path(self.artifacts_dir).mkdir(parents=True, exist_ok=True)

        self._X_global_full = None
        self._X_norm_full = None

        # Load recipes (robust: try Firestore → fallback to CSV)
        if recipes_source == "firestore" and db is not None:
            try:
                self.dataset = self._load_recipes_from_firestore(db, recipes_collection)
            except Exception as e:
                print(f"[Firestore] ERROR while loading recipes: {e}")
                print(f"[Fallback] Loading recipes from CSV at: {recipes_path}")
                if not os.path.exists(recipes_path):
                    raise RuntimeError(
                        "Failed to load recipes from Firestore and CSV file not found."
                    ) from e
                raw = pd.read_csv(recipes_path, on_bad_lines="skip")
                self.dataset = clean_recipes_df(raw)
        else:
            if not os.path.exists(recipes_path):
                raise FileNotFoundError(f"Recipes not found at {recipes_path}")
            raw = pd.read_csv(recipes_path, on_bad_lines="skip")
            self.dataset = clean_recipes_df(raw)

        self.dataset = self.dataset.reset_index(drop=True)
        # stable global row index for fast retrieval
        self.dataset["row_ix"] = np.arange(len(self.dataset), dtype=int)
        self.n_recipes = len(self.dataset)

        # Load artifacts if present
        self.goal_dt = self._safe_load("goal_dt.joblib")
        self.user_scaler = self._safe_load("user_kmeans.scaler.joblib")
        self.user_kmeans = self._safe_load("user_kmeans.model.joblib")
        self.nut_scaler = self._safe_load("recipe_nutrition.scaler.joblib")

        # Precompute global matrix if desired
        if precompute_knn:
            self._ensure_global_matrix()

        # Lookup parquet (optional)
        self.lookup = None
        lp = Path(self.artifacts_dir) / "recipes_lookup.parquet"
        if lp.exists():
            self.lookup = pd.read_parquet(lp)

    def _safe_load(self, name: str):
        p = Path(self.artifacts_dir) / name
        return joblib.load(p) if p.exists() else None

    # ---------- Firestore loader (robust & paginated) ----------
    def _load_recipes_from_firestore(self, db, collection_name: str) -> pd.DataFrame:
        """
        Robust, paginated Firestore loader.
        - Uses select() to reduce payload size
        - Paginates with order_by + start_after to avoid timeouts
        - Raises on any exception so caller can fall back to CSV
        """
        start = time.time()
        fields = [
            "Name", "CookTime", "PrepTime", "TotalTime",
            "RecipeIngredientParts", "RecipeInstructions",
            *NUTRITION_COLS
        ]

        docs = []
        page_size = 500
        last_doc = None

        try:
            while True:
                q = db.collection(collection_name).select(fields).order_by("Name").limit(page_size)
                if last_doc is not None:
                    q = q.start_after(last_doc)

                batch = list(q.stream())  # may raise ServiceUnavailable, etc.
                if not batch:
                    break

                for snap in batch:
                    docs.append(snap.to_dict())

                last_doc = batch[-1]  # paginate

        except Exception as ex:
            # Bubble up to __init__ so it can fall back to CSV
            raise RuntimeError(f"Firestore stream failed: {ex}") from ex

        df = pd.DataFrame.from_records(docs) if docs else pd.DataFrame(columns=fields)
        df = clean_recipes_df(df)
        print(f"[Firestore] Loaded {len(df)} recipes in {time.time()-start:.2f}s")
        return df

    # ---------- Training orchestration ----------
    def train_all(
        self,
        recipes_path: str = "Data/recipes.csv",
        users_path: Optional[str] = None,
        n_clusters: int = 8,
        artifacts_dir: Optional[str] = None,
        min_df: int = 5,
    ) -> Dict[str, Any]:
        art = Path(artifacts_dir or self.artifacts_dir)
        art.mkdir(parents=True, exist_ok=True)

        recipes = pd.read_csv(recipes_path, on_bad_lines="skip")
        recipes_meta = train_recipe_models(recipes, art, min_df=min_df)

        if users_path and os.path.exists(users_path):
            users = pd.read_csv(users_path)
        else:
            rng = np.random.default_rng(42)
            n = 500
            users = pd.DataFrame({
                "age": rng.integers(16, 70, size=n),
                "gender": rng.choice(["Male", "Female"], size=n),
                "height": np.clip(rng.normal(168, 10, size=n), 140, 200),
                "weight": np.clip(rng.normal(72, 15, size=n), 40, 150),
                "activity_level": rng.choice(list(ACTIVITY_MAP.keys()), size=n, p=[0.15, 0.2, 0.4, 0.05, 0.15, 0.05]),
            })

        goal_meta = train_goal_classifier(users, art)
        kmeans_meta = train_user_kmeans(users, art, n_clusters=n_clusters)

        manifest = {
            "recipes": recipes_meta,
            "goal_classifier": goal_meta,
            "user_kmeans": kmeans_meta,
        }
        with open(art / "MODEL_MANIFEST.json", "w") as f:
            json.dump(manifest, f, indent=2)

        # Hot-reload artifacts
        self.goal_dt = joblib.load(art / "goal_dt.joblib")
        self.user_scaler = joblib.load(art / "user_kmeans.scaler.joblib")
        self.user_kmeans = joblib.load(art / "user_kmeans.model.joblib")
        self.nut_scaler = joblib.load(art / "recipe_nutrition.scaler.joblib")
        self.lookup = pd.read_parquet(art / "recipes_lookup.parquet")
        evaluate_total_model(users,artifacts=art,)
        return manifest

    # ---------- Goal & Cluster ----------
    def predict_goal(self, age: int, gender: str, height: float, weight: float, activity_level: str) -> Optional[str]:
        if self.goal_dt is None:
            bmi = calc_bmi(weight, height)
            return goal_heuristic(bmi, activity_level)
        X = pd.DataFrame([{
            "age": age,
            "gender": gender,
            "height": height,
            "weight": weight,
            "activity_level": activity_level,
        }])
        pred = self.goal_dt.predict(X)[0]
        return str(pred)

    def predict_cluster(self, age: int, gender: str, height: float, weight: float, activity_level: str) -> Optional[int]:
        if self.user_scaler is None or self.user_kmeans is None:
            return None
        gender_num = 1 if str(gender).lower().startswith("m") else 0
        activity_num = ACTIVITY_MAP.get(activity_level, 1.55)
        bmi = calc_bmi(weight, height)
        bmr = mifflin_st_jeor_bmr(gender, weight, height, age)
        tdee = bmr * activity_multiplier(activity_level)
        feat = pd.DataFrame([{
            "age": age, "height": height, "weight": weight, "BMI": bmi, "TDEE": tdee,
            "gender_num": gender_num, "activity_num": activity_num
        }])
        Xs = self.user_scaler.transform(feat)
        cid = int(self.user_kmeans.predict(Xs)[0])
        return cid

    def apply_goal_multiplier(self, tdee: float, goal: Optional[str]) -> float:
        if not goal:
            return tdee
        g = goal.lower().strip()
        if "athletic" in g:
            return tdee * 1.10
        if "muscle" in g or "gain" in g or "weight gain" in g:
            return tdee * 1.15
        if "loss" in g or "fat loss" in g or "weight loss" in g or "cut" in g:
            return tdee * 0.85
        return tdee

    # ---------- Global nutrition matrix (fast path) ----------
    def _ensure_global_matrix(self):
        """Precompute scaled nutrition matrix once (and its L2-normalized copy)."""
        if self.nut_scaler is None:
            self.nut_scaler = StandardScaler().fit(self.dataset[NUTRITION_COLS].to_numpy())
        if self._X_global_full is None:
            X = self.nut_scaler.transform(self.dataset[NUTRITION_COLS].to_numpy())
            self._X_global_full = X
            norms = np.linalg.norm(X, axis=1, keepdims=True) + 1e-12
            self._X_norm_full = X / norms

    # ---------- Filtering ----------
    def _word_boundary_regex(self, words: set) -> str:
        if not words:
            return ""
        esc = [re.escape(w) for w in sorted(words) if w]
        return r"(?i)\b(?:%s)(?:s|es)?\b" % "|".join(esc)

    def _daily_macro_targets(self, user: Dict[str, Any], daily_kcal: float, goal: str) -> Dict[str, float]:
        g = (goal or "").lower()
        cond = set(re.split(r"[,;\s]+", str(user.get("health_conditions") or ""))) if user.get("health_conditions") else set()
        pref = (str(user.get("food_preferences") or "")).lower()
        weight = float(user.get("weight", 70.0))

        # Protein (g/kg/day)
        if "kidneyDisease" in cond:
            prot_g_per_kg = 0.7
        elif "athletic" in g or "muscle" in g:
            prot_g_per_kg = 1.8
        elif "loss" in g or "fat loss" in g:
            prot_g_per_kg = 1.6
        else:
            prot_g_per_kg = 1.0
        protein_g = max(40.0, min(2.2 * weight, prot_g_per_kg * weight))

        # Fat (% kcal)
        if "keto" in pref:
            fat_pct = 0.65
        elif "heartDisease" in cond or "highCholesterol" in cond:
            fat_pct = 0.25
        elif "loss" in g or "fat loss" in g:
            fat_pct = 0.28
        else:
            fat_pct = 0.30
        fat_g = (fat_pct * daily_kcal) / 9.0

        # Saturated fat cap (g/day)
        sat_pct = 0.07 if ("heartDisease" in cond or "highCholesterol" in cond) else 0.10
        sat_g = (sat_pct * daily_kcal) / 9.0

        # Sugar proxy
        sug_pct = 0.07 if ("diabetes" in cond or "bloodSugarIssues" in cond) else 0.10
        sugar_g = (sug_pct * daily_kcal) / 4.0

        # Carbs (rest) or keto clamp
        if "keto" in pref:
            carb_g = 30.0
        else:
            kcal_rest = daily_kcal - (protein_g * 4.0) - (fat_g * 9.0)
            carb_g = max(40.0, kcal_rest / 4.0)

        # Sodium (mg/day) & Cholesterol (mg/day)
        sodium_mg = 1500.0 if ("highBloodPressure" in cond or "kidneyDisease" in cond) else 2000.0
        chol_mg = 150.0 if ("heartDisease" in cond or "highCholesterol" in cond) else 300.0

        # Fiber (g/day)
        fiber_g = 14.0 * (daily_kcal / 1000.0)

        return {
            "Calories": float(daily_kcal),
            "FatContent": float(fat_g),
            "SaturatedFatContent": float(sat_g),
            "CholesterolContent": float(chol_mg),
            "SodiumContent": float(sodium_mg),
            "CarbohydrateContent": float(carb_g),
            "FiberContent": float(fiber_g),
            "SugarContent": float(sugar_g),
            "ProteinContent": float(protein_g),
        }

    def _extract_and_filter(
        self,
        df: pd.DataFrame,
        user: Dict[str, Any],
        daily_target: Optional[float] = None,
        goal: Optional[str] = None,
        meals_per_day: int = 3,
    ) -> pd.DataFrame:
        extracted = df.copy()

        ing_text = extracted.get("_ING_TEXT_CACHE")
        if ing_text is None:
            ing_text = extracted.apply(_ingredients_text, axis=1)
            extracted["_ING_TEXT_CACHE"] = ing_text

        pref = (user.get("food_preferences") or "").strip()
        cond_raw = (user.get("health_conditions") or "")
        conditions = set(re.split(r"[,;\s]+", cond_raw)) if cond_raw else set()

        # Ingredient bans
        banned: set = set()
        if pref == FoodPref.vegan.value:
            banned |= (MEATS | FISH | DAIRY | EGG | HONEY | GELATIN)
        elif pref == FoodPref.vegetarian.value:
            banned |= MEATS
        elif pref == FoodPref.pescatarian.value:
            banned |= (MEATS - FISH)
        elif pref == FoodPref.gluten_free.value or "celiacDisease" in conditions:
            banned |= GLUTEN_GRAINS
        elif pref == FoodPref.paleo.value:
            banned |= (GLUTEN_GRAINS | LEGUMES | DAIRY)
        if "lactoseIntolerance" in conditions:
            banned |= DAIRY
        for key, words in {
            "nutAllergy": {"almond","walnut","pecan","cashew","hazelnut","pistachio","macadamia","peanut"},
            "shellfishAllergy": {"shrimp","prawn","lobster","crab","clam","mussel","oyster","scallop"},
            "soyAllergy": {"soy","soybean","edamame","tofu","tempeh","soya"},
            "eggAllergy": {"egg","eggs"},
        }.items():
            if key in conditions:
                banned |= words

        if banned:
            patt = self._word_boundary_regex(banned)
            mask_ok = ~ing_text.str.contains(patt, na=False, regex=True)
            extracted = extracted[mask_ok]
            ing_text = extracted["_ING_TEXT_CACHE"]

        # Numeric caps
        if daily_target is None:
            age = int(user.get("age", 30))
            gender = str(user.get("gender", "Male"))
            height = float(user.get("height", 170.0))
            weight = float(user.get("weight", 70.0))
            activity = str(user.get("activity_level", ActivityLevel.moderate_active.value))
            bmr = mifflin_st_jeor_bmr(gender, weight, height, age)
            tdee = bmr * activity_multiplier(activity)
            daily_target = self.apply_goal_multiplier(tdee, user.get("fitness_goal"))

        day_targets = self._daily_macro_targets(user, float(daily_target), goal or str(user.get("fitness_goal") or ""))

        splits = default_meal_split(meals_per_day)
        max_frac = max(splits.values()) if splits else 0.4
        tol = 1.10

        per_recipe_caps = {
            "Calories": day_targets["Calories"] * max_frac * tol,
            "SodiumContent": day_targets["SodiumContent"] * max_frac * tol,
            "SaturatedFatContent": day_targets["SaturatedFatContent"] * max_frac * tol,
            "CholesterolContent": day_targets["CholesterolContent"] * max_frac * tol,
            "SugarContent": day_targets["SugarContent"] * max_frac * tol,
        }
        if "diabetes" in conditions or "bloodSugarIssues" in conditions:
            per_recipe_caps["CarbohydrateContent"] = day_targets["CarbohydrateContent"] * max_frac * 1.05
        if "kidneyDisease" in conditions:
            per_recipe_caps["ProteinContent"] = day_targets["ProteinContent"] * max_frac * 1.05
        if pref.lower().find("keto") >= 0:
            per_recipe_caps["CarbohydrateContent"] = min(per_recipe_caps.get("CarbohydrateContent", float("inf")), 15.0)

        dfnum = extracted[NUTRITION_COLS].apply(pd.to_numeric, errors="coerce").fillna(0.0)
        mask = pd.Series(True, index=extracted.index)

        for col, cap in per_recipe_caps.items():
            if col in dfnum.columns:
                mask &= (dfnum[col] <= float(cap))

        kcal_cap = per_recipe_caps["Calories"]
        mask &= (dfnum["Calories"] <= kcal_cap)

        extracted = extracted[mask]
        return extracted

    # ---------- Meal nutrition target ----------
    def _meal_nutrition_target(self, meal_name: str, meal_calories: float, user: Dict[str, Any], fitness_goal: str) -> List[float]:
        splits = default_meal_split(3)  # only used to recover scale if needed
        frac_guess = splits.get(meal_name, 1.0 / max(1, len(splits)))
        daily_kcal_guess = meal_calories / max(1e-6, frac_guess)

        day = self._daily_macro_targets(user, daily_kcal_guess, fitness_goal or "")
        frac = meal_calories / max(1e-6, day["Calories"])

        fat_g   = day["FatContent"] * frac
        sat_g   = min(day["SaturatedFatContent"] * frac, fat_g * 0.4)
        chol_mg = day["CholesterolContent"] * frac
        na_mg   = day["SodiumContent"] * frac
        carb_g  = day["CarbohydrateContent"] * frac
        fiber_g = day["FiberContent"] * frac
        sugar_g = day["SugarContent"] * frac
        prot_g  = day["ProteinContent"] * frac

        return [
            float(meal_calories),
            float(fat_g),
            float(sat_g),
            float(chol_mg),
            float(na_mg),
            float(carb_g),
            float(fiber_g),
            float(sugar_g),
            float(prot_g),
        ]

    # ---------- Feedback storage ----------
    def _feedback_path(self) -> Path:
        return Path(self.artifacts_dir) / "feedback.json"

    def _load_feedback(self) -> Dict[str, Dict[str, int]]:
        p = self._feedback_path()
        if p.exists():
            try:
                with open(p, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    if isinstance(data, dict):
                        return data
            except Exception:
                return {}
        return {}

    def _save_feedback(self, data: Dict[str, Dict[str, int]]):
        p = self._feedback_path()
        p.parent.mkdir(parents=True, exist_ok=True)
        tmp = p.with_suffix(p.suffix + ".tmp")
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)
        os.replace(tmp, p)

    def record_feedback(self, user_id: str, recipe_name: str, liked: bool):
        """Binary feedback: +1 for like, -1 for dislike."""
        data = self._load_feedback()
        u = data.get(user_id, {})
        key = (recipe_name or "").strip().lower()
        if not key:
            return
        u[key] = u.get(key, 0) + (1 if liked else -1)
        data[user_id] = u
        self._save_feedback(data)

    def record_star_rating(self, user_id: str, recipe_name: str, rating: int):
        """Store 1..5 stars as cumulative delta [-2..+2] per (user, recipe)."""
        try:
            rating = int(rating)
        except Exception:
            return
        if rating < 1 or rating > 5:
            return
        data = self._load_feedback()
        u = data.get(user_id, {})
        key = (recipe_name or "").strip().lower()
        if not key:
            return
        delta = rating - 3  # -2..+2
        u[key] = u.get(key, 0) + delta
        data[user_id] = u
        self._save_feedback(data)

    def _feedback_boosts(self, user_id: Optional[str], candidate_names: List[str]) -> np.ndarray:
        if not user_id:
            return np.zeros(len(candidate_names))
        data = self._load_feedback()
        u = data.get(str(user_id), {})
        return np.array([u.get((n or "").strip().lower(), 0) for n in candidate_names], dtype=float)

    # ---------- Fast cosine top-k using global matrix ----------
    def _kneighbors_indices_fast(
        self,
        allowed_row_ix: np.ndarray,
        target_vec: List[float],
        k: int,
        rerank_weights: Optional[np.ndarray] = None,
        user_id: Optional[str] = None,
        pool_k: Optional[int] = None,
    ) -> np.ndarray:
        if allowed_row_ix.size == 0:
            return np.array([], dtype=int)

        self._ensure_global_matrix()

        # query vector (scaled + normalized)
        tq = self.nut_scaler.transform(np.array(target_vec, dtype=float).reshape(1, -1))[0]
        tq = tq / (np.linalg.norm(tq) + 1e-12)

        sims = self._X_norm_full[allowed_row_ix] @ tq
        if pool_k is None:
            pool_k = min(len(allowed_row_ix), max(k * 5, 30))

        part = np.argpartition(-sims, min(pool_k - 1, len(sims) - 1))[:pool_k]
        cand_local = part[np.argsort(-sims[part])]
        cand_local = cand_local[:pool_k]
        cand_row_ix = allowed_row_ix[cand_local]

        if rerank_weights is not None and cand_row_ix.size:
            # weight-aware L2 re-rank
            t_unscaled = self.nut_scaler.transform(np.array(target_vec, dtype=float).reshape(1, -1))[0]
            diff = self._X_global_full[cand_row_ix] - t_unscaled
            scores = (diff ** 2 * rerank_weights).sum(axis=1)
            order = np.argsort(scores)
            cand_row_ix = cand_row_ix[order]

        if user_id is not None and cand_row_ix.size:
            names = self.dataset.loc[cand_row_ix, "Name"].fillna("").astype(str).str.lower().tolist()
            fb = self._feedback_boosts(user_id, names)
            base = np.arange(len(cand_row_ix)) * 1e-6
            order = np.argsort(base - fb)  # higher fb first
            cand_row_ix = cand_row_ix[order]

        return cand_row_ix[:k]

    # (kept for compatibility; not used by the fast path)
    def _kneighbors_indices(
        self,
        extracted: pd.DataFrame,
        target_vec: List[float],
        k: int,
        rerank_weights: Optional[np.ndarray] = None,
        user_id: Optional[str] = None
    ) -> Optional[np.ndarray]:
        n = extracted.shape[0]
        if n == 0:
            return None

        if self.nut_scaler is not None:
            scaler = self.nut_scaler
            X = scaler.transform(extracted.loc[:, NUTRITION_COLS].to_numpy())
            xq = scaler.transform(np.array(target_vec, dtype=float).reshape(1, -1))
        else:
            scaler = StandardScaler().fit(extracted.loc[:, NUTRITION_COLS].to_numpy())
            X = scaler.transform(extracted.loc[:, NUTRITION_COLS].to_numpy())
            xq = scaler.transform(np.array(target_vec, dtype=float).reshape(1, -1))

        knn_local = NearestNeighbors(metric="cosine", algorithm="brute")
        knn_local.fit(X)

        k_eff = max(1, min(k, n))
        pool_k = min(max(k_eff * 5, 30), n)
        cand = knn_local.kneighbors(xq, n_neighbors=pool_k, return_distance=False)[0]

        if rerank_weights is not None:
            t = xq[0]
            diff = X[cand] - t
            w = rerank_weights
            scores = (diff ** 2 * w).sum(axis=1)
            order = np.argsort(scores)[:k_eff]
            cand = cand[order]
        else:
            cand = cand[:k_eff]

        if user_id is not None and len(cand) > 0:
            cand_names = extracted.iloc[cand]["Name"].fillna("").astype(str).str.lower().tolist()
            fb = self._feedback_boosts(user_id, cand_names)
            base = np.arange(len(cand)) * 1e-6
            order = np.argsort(base - fb)[:k_eff]
            cand = cand[order]

        # Map local indices to global row_ix
        local_ix = extracted.iloc[cand].index.values
        return local_ix

    def _records_from_row_ix(self, row_ix: np.ndarray, include_images: bool = True) -> List[Dict[str, Any]]:
        if row_ix.size == 0:
            return []
        rows = self.dataset.loc[row_ix].copy().to_dict("records")
        for r in rows:
            _coerce_time_strings(r)
            if include_images:
                r["Images"] = get_images_links(r.get("Name", ""))
        return rows

    # ---------- Explainability ----------
    def _list_ingredients(self, r: Dict[str, Any]) -> list:
        parts = r.get("RecipeIngredientParts")
        return parse_listish(parts)

    def _allergen_flags(self, ing_list: list) -> list:
        lower = [str(x).lower() for x in ing_list]
        flags = []
        def any_in(words): return any(any(w in item for w in words) for item in lower)
        if any_in(DAIRY): flags.append("contains dairy")
        if any_in(EGG): flags.append("contains egg")
        if any_in(FISH): flags.append("contains fish/seafood")
        if any_in(MEATS - FISH): flags.append("contains meat")
        if any_in(GLUTEN_GRAINS): flags.append("contains gluten")
        if any_in({"peanut","almond","walnut","cashew","hazelnut","pistachio","pecan","macadamia"}): flags.append("contains nuts")
        if any_in({"soy","tofu","tempeh","edamame","soybean"}): flags.append("contains soy")
        return flags

    def _goal_profile(self, goal: str) -> str:
        g = (goal or "").lower()
        if "athletic" in g or "muscle" in g: return "muscle"
        if "loss" in g or "fat" in g: return "loss"
        if "gain" in g: return "gain"
        return "maint"

    def _annotate_explanations(self, recipes: List[Dict[str, Any]], target_vec: List[float], user: Dict[str, Any], meal: str, goal: str):
        if not recipes:
            return
        target = np.array(target_vec, dtype=float)
        tgt = dict(zip(NUTRITION_COLS, target_vec))
        cond = set(re.split(r"[,;\s]+", str(user.get("health_conditions") or ""))) if user.get("health_conditions") else set()
        pref = str(user.get("food_preferences") or "").lower()
        gprof = self._goal_profile(goal)

        prot_hi   = max(0.9 * tgt["ProteinContent"], 25.0)
        sugar_low = min(0.6 * tgt["SugarContent"], 10.0)
        sat_cap   = max(0.8 * tgt["SaturatedFatContent"], 6.0)
        na_cap    = 0.85 * tgt["SodiumContent"]
        fiber_ok  = max(0.9 * tgt["FiberContent"], 5.0)
        cal_tol   = 0.08 * max(200.0, tgt["Calories"])
        carb_keto_cap = 15.0 if "keto" in pref else None

        for r in recipes:
            m = {c: _num(r.get(c)) for c in NUTRITION_COLS}
            vec = np.array([m[c] for c in NUTRITION_COLS], dtype=float)
            diff = vec - target
            score = float(np.dot(diff, diff))
            r["match_score"] = round(1.0 / (1.0 + score), 6)

            reasons: List[str] = []
            if gprof in ("muscle", "gain") and m["ProteinContent"] >= prot_hi:
                reasons.append("high protein for your goal")
            if gprof == "loss":
                if m["Calories"] <= tgt["Calories"] - max(40.0, cal_tol * 0.5): reasons.append("calorie-smart choice")
                if m["FiberContent"] >= fiber_ok: reasons.append("high fiber for fullness")

            if "highBloodPressure" in cond and m["SodiumContent"] <= na_cap:
                reasons.append("low sodium")
            if ("heartDisease" in cond or "highCholesterol" in cond) and m["SaturatedFatContent"] <= sat_cap:
                reasons.append("heart-friendly fats")
            if ("diabetes" in cond or "bloodSugarIssues" in cond) and m["SugarContent"] <= sugar_low:
                reasons.append("diabetes-friendly sugar")
            if "kidneyDisease" in cond and m["ProteinContent"] <= max(tgt["ProteinContent"] * 1.05, 35.0):
                reasons.append("kidney-friendly protein")

            ing_list = self._list_ingredients(r)
            allergens = self._allergen_flags(ing_list)
            if "vegan" in pref and not any(
                tag.startswith(("contains dairy", "contains egg", "contains meat", "contains fish", "contains gelatin", "contains honey"))
                for tag in allergens
            ):
                reasons.append("vegan-friendly")
            if "vegetarian" in pref and not any(tag.startswith("contains meat") for tag in allergens):
                reasons.append("vegetarian-friendly")
            if "gluten" in pref and not any("gluten" in a for a in allergens):
                reasons.append("gluten-free friendly")
            if "keto" in pref and (carb_keto_cap is not None) and m["CarbohydrateContent"] <= carb_keto_cap:
                reasons.append("keto-compatible carbs")

            if abs(m["Calories"] - tgt["Calories"]) <= max(60.0, cal_tol):
                reasons.append("close to calorie target")
            if m["FiberContent"] >= fiber_ok:
                reasons.append("good fiber")
            if m["ProteinContent"] >= prot_hi and "high protein for your goal" not in reasons:
                reasons.append("high protein")

            r["why"] = reasons[:5]

    # ---------- Public recommend ----------
    def recommend_meals(
        self,
        user_profile: Dict[str, Any],
        meals_per_day: int = 3,
        k: int = 5,
        fitness_goal: Optional[str] = None,
        include_images: bool = True,   # allow skipping images for speed
    ) -> Dict[str, Any]:
        age = int(user_profile["age"])
        gender = str(user_profile["gender"])
        height = float(user_profile["height"])
        weight = float(user_profile["weight"])
        activity = str(user_profile.get("activity_level") or ActivityLevel.moderate_active.value)

        bmr = mifflin_st_jeor_bmr(gender, weight, height, age)
        tdee = bmr * activity_multiplier(activity)
        daily_target = self.apply_goal_multiplier(tdee, fitness_goal or user_profile.get("fitness_goal"))

        splits = default_meal_split(meals_per_day)

        cluster_id = self.predict_cluster(age, gender, height, weight, activity)
        w = self._cluster_weight_vector(cluster_id)

        # Filter once
        data = self._extract_and_filter(
            self.dataset,
            user_profile,
            daily_target=daily_target,
            goal=fitness_goal or user_profile.get("fitness_goal"),
            meals_per_day=meals_per_day,
        )
        allowed_row_ix = data["row_ix"].to_numpy() if "row_ix" in data.columns else data.index.to_numpy()
        user_id = str(user_profile.get("user_id") or user_profile.get("email") or "") or None

        results: List[Dict[str, Any]] = []
        for meal, frac in splits.items():
            meal_cals = daily_target * frac
            target_vec = self._meal_nutrition_target(meal, meal_cals, user_profile, fitness_goal or "")
            cand_row_ix = self._kneighbors_indices_fast(
                allowed_row_ix=allowed_row_ix,
                target_vec=target_vec,
                k=k,
                rerank_weights=w,
                user_id=user_id,
            )
            recipes = self._records_from_row_ix(cand_row_ix, include_images=include_images)
            if recipes:
                self._annotate_explanations(recipes, target_vec, user_profile, meal, fitness_goal or "")
            results.append({"meal": meal, "suggested_time": MEAL_TIMES.get(meal, ""), "recipes": recipes})

        return {
            "daily_calories_target": round(daily_target, 2),
            "meal_splits": splits,
            "recommendations": results,
            "user_cluster": cluster_id,
        }

    # ---------- Weekly planner (fast rotation) ----------
    def plan_7_days(
        self, user_profile: Dict[str, Any], meals_per_day: int = 3, k: int = 5, fitness_goal: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Fast weekly planner:
        - pulls a modest candidate pool once
        - rotates picks for 7 days
        """
        min_per_meal = max(5, k)
        wide_k = min(max(min_per_meal * 7, 40), 60)

        base = self.recommend_meals(
            user_profile,
            meals_per_day=meals_per_day,
            k=wide_k,
            fitness_goal=fitness_goal,
            include_images=True,
        )
        splits = base["meal_splits"]
        daily_target = base["daily_calories_target"]

        from collections import deque
        queues = {}
        for block in base["recommendations"]:
            seen = set()
            uniq = []
            for r in block["recipes"]:
                name = (r.get("Name") or "").strip()
                if name and name not in seen:
                    uniq.append(r)
                    seen.add(name)
            queues[block["meal"]] = deque(uniq)

        days = []
        for day in range(1, 8):
            day_meals = []
            for meal in splits.keys():
                q = queues.get(meal)
                if not q or len(q) == 0:
                    base_block = next((b for b in base["recommendations"] if b["meal"] == meal), None)
                    if base_block:
                        q = deque(base_block["recipes"])
                        queues[meal] = q

                picks = []
                if q and len(q) > 0:
                    for _ in range(min_per_meal):
                        picks.append(q[0])
                        q.rotate(-1)
                day_meals.append({"meal": meal, "suggested_time": MEAL_TIMES.get(meal, ""), "recipes": picks})

            days.append({"day": day, "target_calories": daily_target, "meals": day_meals})

        return {
            "daily_calories_target": daily_target,
            "meal_splits": splits,
            "days": days,
            "user_cluster": base.get("user_cluster"),
        }

    # ---------- Ingredient helpers ----------
    @staticmethod
    def _ingredients_set(recipe: Dict[str, Any]) -> set:
        parts = recipe.get("RecipeIngredientParts") or []
        if not isinstance(parts, list):
            parts = parse_listish(parts)
        return set(str(x).strip().lower() for x in parts if str(x).strip())

    # ---------- Cluster weighting ----------
    def _cluster_weight_vector(self, cluster_id: Optional[int]) -> np.ndarray:
        # modest prior weights; adjusted by cluster profile
        w = np.array([1.0, 1.0, 1.1, 1.0, 1.1, 1.0, 1.0, 1.1, 1.0])
        if self.user_kmeans is None or self.user_scaler is None or cluster_id is None:
            return w

        centers = self.user_kmeans.cluster_centers_
        if not (0 <= cluster_id < centers.shape[0]):
            return w

        k = centers.shape[0]
        tdee_rank = np.argsort(centers[:, 4]).tolist().index(cluster_id)
        act_rank = np.argsort(centers[:, 6]).tolist().index(cluster_id)
        bmi_rank = np.argsort(centers[:, 3]).tolist().index(cluster_id)
        weight_rank = np.argsort(centers[:, 2]).tolist().index(cluster_id)

        high_act = (act_rank >= int(0.66 * k)) or (tdee_rank >= int(0.66 * k))
        high_bmi = (bmi_rank >= int(0.66 * k)) or (weight_rank >= int(0.66 * k))
        low_act = (act_rank <= int(0.33 * k)) and (tdee_rank <= int(0.33 * k))

        if high_act:
            w[8] *= 1.25  # Protein
        if high_bmi:
            w[0] *= 1.25  # Calories
            w[7] *= 1.20  # Sugar
        if low_act:
            w[5] *= 1.10  # Carbs
        return w
