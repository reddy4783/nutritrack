import type { DashboardSummary, SevenDayPlan } from '@/types/dashboard-models';
import { auth } from '@/lib/firebase';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const DashboardAPI = {
  getAuthToken: async (): Promise<string | null> => {
    try {
      const user = auth.currentUser;
      if (user) {
        return await user.getIdToken();
      }
    } catch (error) {
      console.error('Failed to get auth token:', error);
    }
    return null;
  },

  request: async <T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> => {
    const token = await DashboardAPI.getAuthToken();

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
      throw new Error(
        error.detail || error.message || `HTTP ${response.status}`
      );
    }

    return response.json();
  },

  getDashboardSummary: async (uid: string): Promise<DashboardSummary> => {
    return DashboardAPI.request<DashboardSummary>(`/api/dashboard/${uid}`);
  },

  get7DayRecommendations: async (uid: string): Promise<SevenDayPlan> => {
    return DashboardAPI.request<SevenDayPlan>(
      `/api/dashboard/${uid}/7day-recommendations`
    );
  },

  selectDietPlan: async (
    uid: string,
    requestData: any
  ): Promise<{ message: string; plan_id: string }> => {
    return DashboardAPI.request(`/api/dashboard/${uid}/select-plan`, {
      method: 'POST',
      body: JSON.stringify(requestData),
    });
  },

  getPlanOptions: async (
    uid: string,
    mealsPerDay: number
  ): Promise<SevenDayPlan> => {
    return DashboardAPI.request<SevenDayPlan>(
      `/api/dashboard/${uid}/plan-options/${mealsPerDay}`
    );
  },

  getUserProfile: async (uid: string): Promise<any> => {
    return DashboardAPI.request(`/api/users/${uid}`);
  },

  updateUserProfile: async (uid: string, data: any): Promise<any> => {
    return DashboardAPI.request(`/api/users/${uid}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};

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
