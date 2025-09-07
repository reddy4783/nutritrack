// Base Recipe interface matching the API response
export interface Recipe {
  Name: string;
  CookTime: string;
  PrepTime: string;
  TotalTime: string;
  RecipeIngredientParts: string[];
  Calories: number;
  FatContent: number;
  SaturatedFatContent: number;
  CholesterolContent: number;
  SodiumContent: number;
  CarbohydrateContent: number;
  FiberContent: number;
  SugarContent: number;
  ProteinContent: number;
  RecipeInstructions: string[];
  RecipeId?: number;
  AuthorId?: number;
  AuthorName?: string;
  DatePublished?: string;
  Description?: string;
  Images?: string;
  why?: string[];
}

// Meal recommendations for a specific meal type
export interface MealRecommendation {
  meal: string;
  suggested_time?: string;
  recipes: Recipe[];
}

// Daily diet recommendation response
export interface DailyRecommendation {
  bmi: number;
  bmi_category: string;
  daily_calories_target: number;
  meal_splits: {
    breakfast: number;
    'morning snack'?: number;
    lunch: number;
    'afternoon snack'?: number;
    dinner: number;
  };
  recommendations: MealRecommendation[];
  user_cluster?: number;
}

// Single day in 7-day plan
export interface PlanDay {
  day: number;
  target_calories: number;
  meals: Array<{
    meal: string;
    suggested_time: string;
    recipes: Recipe[];
  }>;
}

// 7-day diet plan response
export interface SevenDayPlan {
  daily_calories_target: number;
  meal_splits: {
    breakfast: number;
    'morning snack'?: number;
    lunch: number;
    'afternoon snack'?: number;
    dinner: number;
  };
  days: PlanDay[];
  user_cluster?: number;
}

// Diet plan selection (when user activates a plan)
export interface DietPlanSelection {
  uid: string;
  plan_id: string;
  selected_at: string;
  is_active: boolean;
  plan_data: SevenDayPlan;
  start_date: string;
  end_date: string;
}

// Diet plan tracking for individual days
export interface DietPlanTracking {
  uid: string;
  plan_id: string;
  day: number;
  date: string;
  meals_completed: string[];
  total_meals: number;
  completion_percentage: number;
  calories_consumed: number;
  target_calories: number;
  protein_consumed: number;
  carbs_consumed: number;
  fat_consumed: number;
  fiber_consumed: number;
}

// Dashboard summary containing all dashboard data
export interface DashboardSummary {
  uid: string;
  current_plan?: DietPlanSelection;
  today_recommendation?: DailyRecommendation;
  today_progress?: DietPlanTracking;
  weekly_progress: DietPlanTracking[];
  streak_days: number;
}

// Request interfaces for API calls
export interface SelectPlanRequest {
  plan_data: SevenDayPlan;
  start_date: string;
}

export interface MealCompletionRequest {
  meal_name: string;
  calories_consumed?: number;
}

// UI-specific interfaces for dashboard components
export interface NutritionStats {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface DashboardCard {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
}

export interface WeeklyProgress {
  day: string;
  date: string;
  completion: number;
  calories_consumed: number;
  target_calories: number;
}

// Chart data interfaces
export interface ChartDataPoint {
  name: string;
  value: number;
  color?: string;
}

export interface MacroDistribution {
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

// Meal planning interfaces
export interface MealPlanDay {
  date: string;
  dayName: string;
  meals: {
    breakfast?: Recipe;
    'morning snack'?: Recipe;
    lunch?: Recipe;
    'afternoon snack'?: Recipe;
    dinner?: Recipe;
  };
  totalCalories: number;
  completed: boolean;
}

export interface PlanSelectionOption {
  id: string;
  name: string;
  description: string;
  duration: number;
  totalCalories: number;
  plan: SevenDayPlan;
  isRecommended?: boolean;
}

// User preferences for dashboard
export interface DashboardPreferences {
  showCalories: boolean;
  showMacros: boolean;
  showProgress: boolean;
  defaultMealCount: 3 | 4 | 5;
  reminderTimes: {
    breakfast: string;
    lunch: string;
    dinner: string;
  };
}

// API response wrappers
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: any;
}

// Loading states for UI components
export interface LoadingState {
  dashboard: boolean;
  recommendations: boolean;
  planSelection: boolean;
  mealCompletion: boolean;
}

// Dashboard action types for state management
export type DashboardAction =
  | { type: 'LOAD_DASHBOARD_START' }
  | { type: 'LOAD_DASHBOARD_SUCCESS'; payload: DashboardSummary }
  | { type: 'LOAD_DASHBOARD_ERROR'; payload: string }
  | { type: 'SELECT_PLAN_START' }
  | { type: 'SELECT_PLAN_SUCCESS'; payload: DietPlanSelection }
  | { type: 'SELECT_PLAN_ERROR'; payload: string }
  | { type: 'COMPLETE_MEAL_START' }
  | {
      type: 'COMPLETE_MEAL_SUCCESS';
      payload: { meal: string; progress: DietPlanTracking };
    }
  | { type: 'COMPLETE_MEAL_ERROR'; payload: string }
  | { type: 'LOAD_7DAY_PLANS_START' }
  | { type: 'LOAD_7DAY_PLANS_SUCCESS'; payload: SevenDayPlan }
  | { type: 'LOAD_7DAY_PLANS_ERROR'; payload: string };

// Dashboard state interface
export interface DashboardState {
  summary?: DashboardSummary;
  sevenDayPlans?: SevenDayPlan;
  loading: LoadingState;
  error?: string;
  preferences: DashboardPreferences;
}

// Utility types for component props
export interface DashboardComponentProps {
  summary: DashboardSummary;
  onSelectPlan: (plan: SevenDayPlan, startDate: string) => void;
  onCompleteMeal: (mealName: string, calories?: number) => void;
  onRefresh: () => void;
}

export interface MealCardProps {
  meal: MealRecommendation;
  isCompleted: boolean;
  onComplete: (mealName: string, calories?: number) => void;
  showNutrition?: boolean;
}

export interface PlanCardProps {
  plan: SevenDayPlan;
  isSelected?: boolean;
  onSelect: (plan: SevenDayPlan) => void;
  showDetails?: boolean;
}

export interface ProgressChartProps {
  data: WeeklyProgress[];
  height?: number;
  showCalories?: boolean;
}

// Form interfaces for user inputs
export interface PlanSelectionForm {
  selectedPlan: SevenDayPlan;
  startDate: string;
  notifications: boolean;
  mealReminders: boolean;
}

export interface MealCompletionForm {
  mealName: string;
  portionSize: number;
  actualCalories?: number;
  notes?: string;
}

// Constants for dashboard configuration
export const MEAL_TYPES = [
  'breakfast',
  'morning snack',
  'lunch',
  'afternoon snack',
  'dinner',
] as const;

export type MealType = (typeof MEAL_TYPES)[number];

export const BMI_CATEGORIES = {
  UNDERWEIGHT: 'Underweight',
  NORMAL: 'Normal',
  OVERWEIGHT: 'Overweight',
  OBESITY: 'Obesity',
} as const;

export const COMPLETION_THRESHOLDS = {
  EXCELLENT: 90,
  GOOD: 70,
  FAIR: 50,
  POOR: 30,
} as const;
