import type { DashboardSummary, SevenDayPlan } from '@/types/dashboard-models';
import { auth } from '@/lib/firebase';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface RecipeSearchResult {
  recipes: Recipe[];
  suggestions: string[];
  total_found: number;
}

export interface Recipe {
  Name: string;
  CookTime: string;
  PrepTime: string;
  TotalTime: string;
  RecipeIngredientParts: string[];
  RecipeInstructions: string[];
  Calories: number;
  FatContent: number;
  SaturatedFatContent: number;
  CholesterolContent: number;
  SodiumContent: number;
  CarbohydrateContent: number;
  FiberContent: number;
  SugarContent: number;
  ProteinContent: number;
  Images: string;
  YouTubeSearchLink?: string;
  MatchScore?: number;
  MatchPercentage?: number;
  why?: string[];
}

export interface IngredientSearchResult {
  recipes: Recipe[];
  total_found: number;
}

export interface IngredientSuggestions {
  suggestions: string[];
}
export interface NutritionData {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}
async function getAuthToken(): Promise<string | null> {
  try {
    const user = auth.currentUser;
    if (user) {
      return await user.getIdToken();
    }
  } catch (error) {
    console.error('Failed to get auth token:', error);
  }
  return null;
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = await getAuthToken();
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  });
  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({ message: 'Network error' }));
    throw new Error(error.detail || error.message || `HTTP ${response.status}`);
  }
  return response.json();
}

export async function searchRecipes(
  query: string,
  limit = 10
): Promise<RecipeSearchResult> {
  const params = new URLSearchParams({
    q: query,
    limit: limit.toString(),
  });
  return apiRequest<RecipeSearchResult>(`/api/recipes/search?${params}`);
}

export async function getRecipeDetails(recipeName: string): Promise<Recipe> {
  return apiRequest<Recipe>('/api/recipes', {
    method: 'POST',
    body: JSON.stringify({ recipe_name: recipeName }),
  });
}

export async function searchRecipesByIngredients(
  ingredients: string[]
): Promise<IngredientSearchResult> {
  return apiRequest<IngredientSearchResult>(
    `/api/recipes/search-by-ingredients`,
    {
      method: 'POST',
      body: JSON.stringify(ingredients),
    }
  );
}

export async function getIngredientSuggestions(
  query: string
): Promise<IngredientSuggestions> {
  try {
    // Use Open Food Facts API for ingredient suggestions (free and open source)
    const response = await fetch(
      `https://world.openfoodfacts.org/cgi/suggest.pl?tagtype=ingredients&term=${encodeURIComponent(
        query
      )}&json=1`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch ingredient suggestions');
    }

    const data = await response.json();
    console.log(data);

    const uniqueSuggestions: string[] = Array.from(new Set(data)) || [];

    console.log(uniqueSuggestions);
    return { suggestions: uniqueSuggestions };
  } catch (error) {
    console.error(
      'Failed to fetch ingredient suggestions from third-party API:',
      error
    );

    // Fallback to backend API if third-party fails
    try {
      const params = new URLSearchParams({ q: query });
      return apiRequest<IngredientSuggestions>(
        `/api/ingredients/suggestions?${params}`
      );
    } catch (backendError) {
      console.error(
        'Backend ingredient suggestions also failed:',
        backendError
      );
      return { suggestions: [] };
    }
  }
}

export async function getDashboardSummary(
  uid: string
): Promise<DashboardSummary> {
  return apiRequest<DashboardSummary>(`/api/dashboard/${uid}`);
}

export async function get7DayRecommendations(
  uid: string
): Promise<SevenDayPlan> {
  return apiRequest<SevenDayPlan>(`/api/dashboard/${uid}/7day-recommendations`);
}

export async function selectDietPlan(
  uid: string,
  requestData: any
): Promise<{ message: string; plan_id: string }> {
  return apiRequest(`/api/dashboard/${uid}/select-plan`, {
    method: 'POST',
    body: JSON.stringify(requestData),
  });
}

export async function submitRecipeRating(
  recipe_name: string,
  rating: number,
): Promise<{ message: string }> {
  return apiRequest(`/api/recipe-ratings`, {
    method: 'POST',
    body: JSON.stringify({
      recipe_name,
      rating,
    }),
  });
}

export async function completeMeal(
  uid: string,
  mealName: string,
  nutritionData: NutritionData
): Promise<{
  message: string;
  completion_percentage: number;
  nutrition_consumed: NutritionData;
}> {
  const requestData = {
    meal_name: mealName,
    calories_consumed: nutritionData.calories,
    protein_consumed: nutritionData.protein,
    carbs_consumed: nutritionData.carbs,
    fat_consumed: nutritionData.fat,
    fiber_consumed: nutritionData.fiber,
  };

  return apiRequest(`/api/dashboard/${uid}/complete-meal`, {
    method: 'POST',
    body: JSON.stringify(requestData),
  });
}

export async function removeMealCompletion(
  uid: string,
  mealName: string,
  nutritionData?: NutritionData
): Promise<{ message: string; completion_percentage: number }> {
  const requestData = {
    meal_name: mealName,
    calories_removed: nutritionData?.calories || 0,
    protein_removed: nutritionData?.protein || 0,
    carbs_removed: nutritionData?.carbs || 0,
    fat_removed: nutritionData?.fat || 0,
    fiber_removed: nutritionData?.fiber || 0,
  };
  return apiRequest(`/api/dashboard/${uid}/remove-meal`, {
    method: 'POST',
    body: JSON.stringify(requestData),
  });
}

export async function getPlanOptions(
  uid: string,
  mealsPerDay: number
): Promise<SevenDayPlan> {
  return apiRequest<SevenDayPlan>(
    `/api/dashboard/${uid}/plan-options/${mealsPerDay}`
  );
}

export async function getUserProfile(uid: string): Promise<any> {
  return apiRequest(`/api/users/${uid}`);
}

export async function updateUserProfile(uid: string, data: any): Promise<any> {
  return apiRequest(`/api/users/${uid}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}
export function formatISODuration(iso?: string | null): string {
  if (!iso || typeof iso !== 'string') return '';
  // Matches PnYnMnWnDTnHnMnS (we only render days/hours/minutes/seconds)
  const m = iso.match(
    /^P(?:(\d+)Y)?(?:(\d+)M)?(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/
  );
  if (!m) return iso; // fallback to raw if not ISO
  const years = parseInt(m[1] || '0', 10);
  const months = parseInt(m[2] || '0', 10);
  const weeks = parseInt(m[3] || '0', 10);
  const days = parseInt(m[4] || '0', 10) + weeks * 7;
  const hours = parseInt(m[5] || '0', 10);
  const minutes = parseInt(m[6] || '0', 10);
  const seconds = parseInt(m[7] || '0', 10);

  // For recipes, years/months basically never appear; we ignore them for display.
  const parts: string[] = [];
  if (days) parts.push(`${days} ${days === 1 ? 'day' : 'days'}`);
  if (hours) parts.push(`${hours} hr${hours > 1 ? 's' : ''}`);
  if (minutes) parts.push(`${minutes} min`);
  // Show seconds only if nothing else is present
  if (!days && !hours && !minutes && seconds) parts.push(`${seconds} sec`);
  return parts.length ? parts.join(' ') : '0 min';
}

export const dashboardUtils = {
  calculateDayCalories: (meals: any[]): number => {
    return meals.reduce((total, meal) => {
      const mealCalories =
        meal.recipes?.reduce((mealTotal: number, recipe: any) => {
          return mealTotal + (recipe.Calories || 0);
        }, 0) || 0;
      return total + mealCalories;
    }, 0);
  },

  calculateMacros: (recipes: any[]) => {
    const totals = recipes.reduce(
      (acc, recipe) => ({
        protein: acc.protein + (recipe.ProteinContent || 0),
        carbs: acc.carbs + (recipe.CarbohydrateContent || 0),
        fat: acc.fat + (recipe.FatContent || 0),
        fiber: acc.fiber + (recipe.FiberContent || 0),
      }),
      { protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );
    return totals;
  },

  formatMealTime: (time: string): string => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const hour = Number.parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  },

  calculateCompletion: (completed: string[], total: number): number => {
    if (total === 0) return 0;
    return Math.round((completed.length / total) * 100);
  },

  getCompletionColor: (percentage: number): string => {
    if (percentage >= 90) return 'text-green-600';
    if (percentage >= 70) return 'text-blue-600';
    if (percentage >= 50) return 'text-yellow-600';
    return 'text-red-600';
  },

  formatDate: (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  },

  getBMIColor: (category: string): string => {
    switch (category.toLowerCase()) {
      case 'normal':
        return 'text-green-600';
      case 'underweight':
        return 'text-blue-600';
      case 'overweight':
        return 'text-yellow-600';
      case 'obesity':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  },

  generateWeeklyChartData: (weeklyProgress: any[]) => {
    return weeklyProgress.map((progress) => ({
      name: dashboardUtils.formatDate(progress.date),
      completion: progress.completion_percentage,
      calories: progress.calories_consumed,
      target: progress.target_calories,
    }));
  },

  calculateStreak: (progressData: any[]): number => {
    let streak = 0;
    const sortedData = [...progressData].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    for (const progress of sortedData) {
      if (progress.completion_percentage >= 50) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  },
};

export class DashboardError extends Error {
  constructor(message: string, public code?: string, public details?: any) {
    super(message);
    this.name = 'DashboardError';
  }
}

export const dashboardStorage = {
  savePreferences: (preferences: any) => {
    localStorage.setItem('dashboard_preferences', JSON.stringify(preferences));
  },

  loadPreferences: () => {
    const stored = localStorage.getItem('dashboard_preferences');
    return stored ? JSON.parse(stored) : null;
  },

  saveTempPlan: (plan: SevenDayPlan) => {
    localStorage.setItem('temp_selected_plan', JSON.stringify(plan));
  },

  loadTempPlan: (): SevenDayPlan | null => {
    const stored = localStorage.getItem('temp_selected_plan');
    return stored ? JSON.parse(stored) : null;
  },

  clearTempData: () => {
    localStorage.removeItem('temp_selected_plan');
  },
};
