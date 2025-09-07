'use client';

import { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  CalendarDays,
  Target,
  TrendingUp,
  Utensils,
  Clock,
  CheckCircle2,
  Plus,
  Users,
} from 'lucide-react';
import type {
  DashboardSummary,
  MealRecommendation,
  SevenDayPlan,
} from '@/types/dashboard-models';
import { DashboardAPI, dashboardUtils } from '@/lib/dashboard-api';
import { PlanSelectionModal } from '@/components/plan-selection-modal';
import { NutritionCharts } from '@/components/nutrition-charts';
import { SevenDayOverview } from '@/components/seven-day-overview';
import { RecipeDrawer } from '@/components/recipe-drawer';
import { useAuth } from '@/hooks/use-auth';
import {
  completeMeal,
  formatISODuration,
  removeMealCompletion,
} from '@/lib/recipe-api';

export default function DashboardPage() {
  const { user } = useAuth(); // Use the imported useAuth hook
  const [dashboardData, setDashboardData] = useState<DashboardSummary | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPlanSelection, setShowPlanSelection] = useState(false);
  const [selectedRecipes, setSelectedRecipes] = useState<{
    [key: string]: boolean;
  }>({});
  const [nutritionData, setNutritionData] = useState<any>(null);
  const [selectedDrawerRecipe, setSelectedDrawerRecipe] = useState<any>(null);
  const [showRecipeDrawer, setShowRecipeDrawer] = useState(false);

  useEffect(() => {
    if (user?.uid) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    if (!user?.uid) return;

    setLoading(true);
    setError(null);
    try {
      const data = await DashboardAPI.getDashboardSummary(user.uid);
      setDashboardData(data);

      if (data.today_recommendation) {
        const todayNutrition = calculateTodayNutrition(
          data.today_recommendation,
          data.today_progress
        );
        const targetNutrition = calculateTargetNutrition(
          data.today_recommendation
        );
        const weeklyNutrition = data.weekly_progress
          ? calculateWeeklyNutrition(data.weekly_progress)
          : [];

        setNutritionData({
          today: todayNutrition,
          target: targetNutrition,
          weekly: weeklyNutrition,
        });
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setError(
        error instanceof Error ? error.message : 'Failed to load dashboard data'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteRecipe = async (
    mealName: string,
    recipe: any,
    isSelected: boolean
  ) => {
    if (!user?.uid) return;

    try {
    } catch (error) {
      console.error('Failed to update recipe selection:', error);
      alert('Failed to update selection. Please try again.');
    }
  };

  const handleSelectPlan = async (plan: SevenDayPlan, startDate: string) => {
    if (!user?.uid) return;

    try {
      await DashboardAPI.selectDietPlan(user.uid, {
        plan_data: plan,
        start_date: startDate,
      });

      await loadDashboardData();

      alert(
        'Diet plan activated successfully! Your daily recommendations will now come from this plan.'
      );
    } catch (error) {
      console.error('Failed to select plan:', error);
      alert('Failed to activate diet plan. Please try again.');
    }
  };

  const handleRecipeClick = (recipe: any, mealName: string) => {
    setSelectedDrawerRecipe({ ...recipe, mealName });
    setShowRecipeDrawer(true);
  };

  const handleCompleteFromDrawer = async () => {
    if (!selectedDrawerRecipe || !user?.uid) return;

    try {
      await completeMeal(
        user.uid,
        `${selectedDrawerRecipe.mealName}_${selectedDrawerRecipe.Name}`,
        {
          protein: selectedDrawerRecipe.ProteinContent || 0,
          carbs: selectedDrawerRecipe.CarbohydrateContent || 0,
          fat: selectedDrawerRecipe.FatContent || 0,
          fiber: selectedDrawerRecipe.FiberContent || 0,
          calories: selectedDrawerRecipe.Calories || 0,
        }
      );

      await loadDashboardData();
      setShowRecipeDrawer(false);
    } catch (error) {
      console.error('Failed to complete meal:', error);
      alert('Failed to mark meal as complete. Please try again.');
    }
  };

  const handleRemoveFromDrawer = async () => {
    if (!selectedDrawerRecipe || !user?.uid) return;

    try {
      await removeMealCompletion(
        user.uid,
        `${selectedDrawerRecipe.mealName}_${selectedDrawerRecipe.Name}`,
        {
          protein: selectedDrawerRecipe.ProteinContent || 0,
          carbs: selectedDrawerRecipe.CarbohydrateContent || 0,
          fat: selectedDrawerRecipe.FatContent || 0,
          fiber: selectedDrawerRecipe.FiberContent || 0,
          calories: selectedDrawerRecipe.Calories || 0,
        }
      );
      await loadDashboardData();
      setShowRecipeDrawer(false);
    } catch (error) {
      console.error('Failed to remove meal:', error);
      alert('Failed to remove meal. Please try again.');
    }
  };

  const isDrawerRecipeCompleted = selectedDrawerRecipe
    ? dashboardData?.today_progress?.meals_completed.includes(
        `${selectedDrawerRecipe.mealName}_${selectedDrawerRecipe.Name}`
      )
    : false;

  const calculateTodayNutrition = (recommendation: any, progress: any) => {
    const consumed = { protein: 0, carbs: 0, fat: 0, fiber: 0, calories: 0 };

    if (progress?.meals_completed && recommendation?.recommendations) {
      recommendation.recommendations.forEach((meal: any) => {
        meal.recipes.forEach((recipe: any) => {
          const recipeKey = `${meal.meal}_${recipe.Name}`;
          if (progress.meals_completed.includes(recipeKey)) {
            consumed.protein += recipe.ProteinContent || 0;
            consumed.carbs += recipe.CarbohydrateContent || 0;
            consumed.fat += recipe.FatContent || 0;
            consumed.fiber += recipe.FiberContent || 0;
            consumed.calories += recipe.Calories || 0;
          }
        });
      });
    }

    return consumed;
  };

  const calculateTargetNutrition = (recommendation: any) => {
    const target = {
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      calories: recommendation.daily_calories_target || 0,
    };

    if (recommendation?.recommendations) {
      recommendation.recommendations.forEach((meal: any) => {
        meal.recipes.forEach((recipe: any) => {
          target.protein += recipe.ProteinContent || 0;
          target.carbs += recipe.CarbohydrateContent || 0;
          target.fat += recipe.FatContent || 0;
          target.fiber += recipe.FiberContent || 0;
        });
      });
    }

    return target;
  };

  const calculateWeeklyNutrition = (weeklyProgress: any[]) => {
    return weeklyProgress.map((day, index) => ({
      day: `Day ${index + 1}`,
      protein: day.protein_consumed || 0,
      carbs: day.carbs_consumed || 0,
      fat: day.fat_consumed || 0,
      fiber: day.fiber_consumed || 0,
      calories: day.calories_consumed || 0,
    }));
  };

  if (!user) {
    return (
      <div className='min-h-screen bg-background flex items-center justify-center'>
        <div className='text-center'>
          <p className='text-muted-foreground'>
            Please log in to access your dashboard
          </p>
          <Button
            onClick={() => (window.location.href = '/auth/login')}
            className='mt-4'
          >
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className='min-h-screen bg-background flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4'></div>
          <p className='text-muted-foreground'>
            Loading your nutrition dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='min-h-screen bg-background flex items-center justify-center'>
        <div className='text-center'>
          <p className='text-destructive mb-4'>{error}</p>
          <Button onClick={loadDashboardData}>Retry</Button>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className='min-h-screen bg-background flex items-center justify-center'>
        <div className='text-center'>
          <p className='text-destructive'>No dashboard data available</p>
          <Button
            onClick={loadDashboardData}
            className='mt-4'
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const todayRec = dashboardData.today_recommendation;
  const todayProgress = dashboardData.today_progress;
  const currentDay = dashboardData.current_plan
    ? Math.floor(
        (new Date().getTime() -
          new Date(dashboardData.current_plan.start_date).getTime()) /
          (1000 * 60 * 60 * 24)
      ) + 1
    : undefined;

  return (
    <div className='min-h-screen bg-background'>
      {/* Header */}
      <header className='border-b bg-card'>
        <div className='container mx-auto px-6 py-4'>
          <div className='flex items-center justify-between'>
            <div>
              <h1 className='text-2xl font-bold text-foreground'>
                Nutrition Dashboard
              </h1>
              <p className='text-muted-foreground'>
                Track your daily nutrition and meal plans
              </p>
            </div>
            <div className='flex items-center gap-4'>
              {dashboardData?.current_plan ? (
                <Badge
                  variant='secondary'
                  className='flex items-center gap-2'
                >
                  <TrendingUp className='h-4 w-4' />
                  {dashboardData.streak_days} day streak
                </Badge>
              ) : null}
              <Button
                variant='outline'
                size='sm'
                onClick={() => setShowPlanSelection(true)}
              >
                <CalendarDays className='h-4 w-4 mr-2' />
                {dashboardData.current_plan
                  ? 'Change Plan'
                  : 'Select 7-Day Plan'}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className='container mx-auto px-6 py-8'>
        {/* Active Plan Status */}
        {dashboardData.current_plan && (
          <Card className='mb-6 border-primary/20 bg-primary/5'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2 text-primary'>
                <CalendarDays className='h-5 w-5' />
                Active 7-Day Plan
              </CardTitle>
              <CardDescription>
                Your personalized meal plan is active from{' '}
                {dashboardUtils.formatDate(
                  dashboardData.current_plan.start_date
                )}{' '}
                to{' '}
                {dashboardUtils.formatDate(dashboardData.current_plan.end_date)}
                {currentDay && ` • Currently on Day ${currentDay}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-4'>
                  <Badge variant='default'>Active</Badge>
                  <span className='text-sm text-muted-foreground'>
                    Daily recommendations are coming from your selected plan
                  </span>
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => setShowPlanSelection(true)}
                >
                  <Plus className='h-4 w-4 mr-2' />
                  Select New Plan
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Get Started Card */}
        {!dashboardData.current_plan && (
          <Card className='mb-6 border-transparent bg-gradient-to-r from-indigo-50 to-purple-50 shadow-md hover:shadow-xl transition-shadow rounded-2xl'>
            <CardHeader className='pb-0'>
              <CardTitle className='flex items-center gap-3 text-indigo-700 text-lg font-bold'>
                <Target className='h-6 w-6 text-indigo-500 bg-indigo-100 rounded-full p-1' />
                Start Your 7-Day Meal Plan
              </CardTitle>
              <CardDescription className='text-gray-600 mt-1'>
                Activate a personalized 7-day meal plan to receive consistent
                daily recommendations and track your progress.
              </CardDescription>
            </CardHeader>
            <CardContent className='pt-4'>
              <Button
                onClick={() => setShowPlanSelection(true)}
                className='w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold hover:bg-indigo-700 shadow-lg rounded-xl py-3 transition-all'
              >
                <CalendarDays className='h-5 w-5' />
                Browse 7-Day Plans
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Overview Cards */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Daily Target
              </CardTitle>
              <Target className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-primary'>
                {Math.round(todayRec?.daily_calories_target || 0)} cal
              </div>
              <p className='text-xs text-muted-foreground'>
                BMI: {todayRec?.bmi} ({todayRec?.bmi_category})
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Consumed</CardTitle>
              <Utensils className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-yellow-600'>
                {Math.round(todayProgress?.calories_consumed || 0)} cal
              </div>
              <p className='text-xs text-muted-foreground'>
                {Math.round(
                  ((todayProgress?.calories_consumed || 0) /
                    (todayRec?.daily_calories_target || 1)) *
                    100
                )}
                % of target
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Meals Complete
              </CardTitle>
              <CheckCircle2 className='h-4 w-4 text-muted-foreground' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-yellow-600'>
                {todayProgress?.meals_completed.length || 0}/
                {todayProgress?.total_meals || 0}
              </div>
              <p className='text-xs text-muted-foreground'>
                {Math.round(todayProgress?.completion_percentage || 0)}%
                complete
              </p>
            </CardContent>
          </Card>

          {dashboardData?.current_plan ? (
            <Card>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>Streak</CardTitle>
                <TrendingUp className='h-4 w-4 text-muted-foreground' />
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold text-chart-3'>
                  {dashboardData.streak_days}
                </div>
                <p className='text-xs text-muted-foreground'>
                  consecutive days
                </p>
              </CardContent>
            </Card>
          ) : null}
        </div>

        {/* Progress Bar */}
        <Card className='mb-8'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Target className='h-5 w-5' />
              Today's Progress
            </CardTitle>
            <CardDescription>
              Track your meal completion and calorie intake for today
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-4'>
              <div>
                <div className='flex justify-between text-sm mb-2'>
                  <span>Meal Completion</span>
                  <span>
                    {Math.round(todayProgress?.completion_percentage || 0)}%
                  </span>
                </div>
                <Progress
                  value={todayProgress?.completion_percentage || 0}
                  className='h-2'
                />
              </div>
              <div>
                <div className='flex justify-between text-sm mb-2'>
                  <span>Calorie Intake</span>
                  <span>
                    {Math.round(todayProgress?.calories_consumed || 0)} /{' '}
                    {Math.round(todayRec?.daily_calories_target || 0)} cal
                  </span>
                </div>
                <Progress
                  value={
                    ((todayProgress?.calories_consumed || 0) /
                      (todayRec?.daily_calories_target || 1)) *
                    100
                  }
                  className='h-2'
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Nutrition Charts */}
        {nutritionData && (
          <div className='mb-8'>
            <NutritionCharts
              todayData={nutritionData.today}
              targetData={nutritionData.target}
              weeklyData={nutritionData.weekly}
            />
          </div>
        )}

        {/* Weekly Progress Overview */}
        {dashboardData.current_plan &&
          dashboardData.weekly_progress.length > 0 && (
            <Card className='mb-8'>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <TrendingUp className='h-5 w-5' />
                  Weekly Progress Overview
                </CardTitle>
                <CardDescription>
                  Track your weekly nutrition trends and meal completion across
                  your 7-day plan
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3'>
                  {dashboardData.weekly_progress
                    .slice(0, 7)
                    .map((day, index) => {
                      const dayNumber = index + 1;
                      const isCurrentDay = dayNumber === currentDay;
                      const completionRate = day.completion_percentage || 0;
                      const caloriesConsumed = day.calories_consumed || 0;
                      const targetCalories =
                        day.target_calories ||
                        todayRec?.daily_calories_target ||
                        0;

                      return (
                        <div
                          key={index}
                          className={`relative overflow-hidden rounded-xl border-2 transition-all duration-300 ${
                            isCurrentDay
                              ? 'border-primary bg-gradient-to-br from-primary/10 to-primary/5 shadow-lg scale-105'
                              : 'border-gray-200 bg-gradient-to-br from-gray-50 to-white hover:shadow-md hover:border-primary/30'
                          }`}
                        >
                          <div className='p-4'>
                            {/* Day Header */}
                            <div className='text-center mb-3'>
                              <div
                                className={`text-lg font-bold ${
                                  isCurrentDay
                                    ? 'text-primary'
                                    : 'text-gray-900'
                                }`}
                              >
                                Day {dayNumber}
                              </div>
                              {isCurrentDay && (
                                <Badge
                                  variant='default'
                                  className='text-xs mt-1'
                                >
                                  Today
                                </Badge>
                              )}
                            </div>

                            {/* Progress Circle */}
                            <div className='flex justify-center mb-3'>
                              <div className='relative w-16 h-16'>
                                <svg
                                  className='w-16 h-16 transform -rotate-90'
                                  viewBox='0 0 64 64'
                                >
                                  <circle
                                    cx='32'
                                    cy='32'
                                    r='28'
                                    stroke='currentColor'
                                    strokeWidth='4'
                                    fill='none'
                                    className='text-gray-200'
                                  />
                                  <circle
                                    cx='32'
                                    cy='32'
                                    r='28'
                                    stroke='currentColor'
                                    strokeWidth='4'
                                    fill='none'
                                    strokeDasharray={`${2 * Math.PI * 28}`}
                                    strokeDashoffset={`${
                                      2 *
                                      Math.PI *
                                      28 *
                                      (1 - completionRate / 100)
                                    }`}
                                    className={
                                      isCurrentDay
                                        ? 'text-primary'
                                        : 'text-emerald-500'
                                    }
                                    strokeLinecap='round'
                                  />
                                </svg>
                                <div className='absolute inset-0 flex items-center justify-center'>
                                  <span
                                    className={`text-sm font-bold ${
                                      isCurrentDay
                                        ? 'text-primary'
                                        : 'text-gray-900'
                                    }`}
                                  >
                                    {Math.round(completionRate)}%
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Calories Info */}
                            <div className='text-center space-y-1'>
                              <div className='text-sm font-semibold text-gray-900'>
                                {Math.round(caloriesConsumed)} cal
                              </div>
                              <div className='text-xs text-gray-500'>
                                of {Math.round(targetCalories)}
                              </div>
                            </div>

                            {/* Nutrition Pills */}
                            <div className='mt-3 space-y-1'>
                              <div className='flex justify-between text-xs'>
                                <span className='text-emerald-600 font-medium'>
                                  P: {Math.round(day.protein_consumed || 0)}g
                                </span>
                                <span className='text-blue-600 font-medium'>
                                  C: {Math.round(day.carbs_consumed || 0)}g
                                </span>
                              </div>
                              <div className='flex justify-between text-xs'>
                                <span className='text-orange-600 font-medium'>
                                  F: {Math.round(day.fat_consumed || 0)}g
                                </span>
                                <span className='text-purple-600 font-medium'>
                                  Fb: {Math.round(day.fiber_consumed || 0)}g
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Current Day Indicator */}
                          {isCurrentDay && (
                            <div className='absolute top-0 right-0 w-0 h-0 border-l-[20px] border-l-transparent border-t-[20px] border-t-primary' />
                          )}
                        </div>
                      );
                    })}
                </div>

                {/* Weekly Summary */}
                <div className='mt-6 grid grid-cols-2 md:grid-cols-4 gap-4'>
                  <div className='bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl p-4 border border-emerald-200'>
                    <div className='text-2xl font-bold text-emerald-600'>
                      {Math.round(
                        dashboardData.weekly_progress.reduce(
                          (sum, day) => sum + (day.calories_consumed || 0),
                          0
                        )
                      )}
                    </div>
                    <div className='text-sm text-emerald-700'>
                      Total Calories
                    </div>
                  </div>
                  <div className='bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200'>
                    <div className='text-2xl font-bold text-blue-600'>
                      {Math.round(
                        dashboardData.weekly_progress.reduce(
                          (sum, day) => sum + (day.completion_percentage || 0),
                          0
                        ) / dashboardData.weekly_progress.length
                      )}
                      %
                    </div>
                    <div className='text-sm text-blue-700'>Avg Completion</div>
                  </div>
                  <div className='bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 border border-orange-200'>
                    <div className='text-2xl font-bold text-orange-600'>
                      {
                        dashboardData.weekly_progress.filter(
                          (day) => (day.completion_percentage || 0) >= 80
                        ).length
                      }
                    </div>
                    <div className='text-sm text-orange-700'>Good Days</div>
                  </div>
                  <div className='bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200'>
                    <div className='text-2xl font-bold text-purple-600'>
                      {dashboardData.streak_days}
                    </div>
                    <div className='text-sm text-purple-700'>Day Streak</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Utensils className='h-5 w-5' />
              Today's Meal Plan - Select Your Choices
            </CardTitle>
            <CardDescription>
              Choose from multiple recipe options for each meal. Track
              individual items for precise nutrition.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-8'>
              {todayRec?.recommendations.map((meal, index) => (
                <SelectableMealCard
                  key={index}
                  meal={meal}
                  completedMeals={todayProgress?.meals_completed || []}
                  onRecipeToggle={handleCompleteRecipe}
                  onRecipeClick={handleRecipeClick}
                />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* 7-Day Plan Overview */}
        {dashboardData.current_plan && (
          <div className='mb-8'>
            <SevenDayOverview
              plan={dashboardData.current_plan.plan_data}
              currentDay={currentDay || 1}
              completedMeals={todayProgress?.meals_completed || []}
              onSelectDay={(day) => console.log(`Selected day ${day}`)}
              onCompleteMeal={(mealName, recipe) =>
                handleCompleteRecipe(mealName, recipe, true)
              }
            />
          </div>
        )}

        {/* Modals and Drawers */}
        <PlanSelectionModal
          open={showPlanSelection}
          onOpenChange={setShowPlanSelection}
          onSelectPlan={handleSelectPlan}
        />

        {/* Recipe Drawer */}
        <RecipeDrawer
          recipe={selectedDrawerRecipe}
          open={showRecipeDrawer}
          onOpenChange={setShowRecipeDrawer}
          onMarkComplete={handleCompleteFromDrawer}
          onRemoveComplete={handleRemoveFromDrawer}
          isCompleted={isDrawerRecipeCompleted}
        />
      </main>
    </div>
  );
}

interface SelectableMealCardProps {
  meal: MealRecommendation;
  completedMeals: string[];
  onRecipeToggle: (mealName: string, recipe: any, isSelected: boolean) => void;
  onRecipeClick?: (recipe: any, mealName: string) => void;
}

function SelectableMealCard({
  meal,
  completedMeals,
  onRecipeToggle,
  onRecipeClick,
}: SelectableMealCardProps) {
  const [selectedRecipes, setSelectedRecipes] = useState<{
    [key: string]: boolean;
  }>({});

  const handleRecipeToggle = (recipe: any) => {
    const recipeKey = `${meal.meal}_${recipe.Name}`;
    const isCurrentlySelected =
      selectedRecipes[recipeKey] || completedMeals.includes(recipeKey);
    const newSelection = !isCurrentlySelected;

    setSelectedRecipes((prev) => ({
      ...prev,
      [recipeKey]: newSelection,
    }));

    onRecipeToggle(meal.meal, recipe, newSelection);
  };

  const getSelectedNutrition = () => {
    const nutrition = { protein: 0, carbs: 0, fat: 0, fiber: 0, calories: 0 };

    meal.recipes.forEach((recipe) => {
      const recipeKey = `${meal.meal}_${recipe.Name}`;
      if (selectedRecipes[recipeKey] || completedMeals.includes(recipeKey)) {
        nutrition.protein += recipe.ProteinContent || 0;
        nutrition.carbs += recipe.CarbohydrateContent || 0;
        nutrition.fat += recipe.FatContent || 0;
        nutrition.fiber += recipe.FiberContent || 0;
        nutrition.calories += recipe.Calories || 0;
      }
    });

    return nutrition;
  };

  const selectedNutrition = getSelectedNutrition();
  const getMealIcon = (mealType: string) => {
    const type = mealType.toLowerCase();
    if (type.includes('breakfast')) return '🌅';
    if (type.includes('lunch')) return '☀️';
    if (type.includes('dinner')) return '🌙';
    if (type.includes('morning') && type.includes('snack')) return '🥐';
    if (type.includes('afternoon') && type.includes('snack')) return '🍎';
    if (type.includes('evening') && type.includes('snack')) return '🥜';
    if (type.includes('snack')) return '🍓';
    return '🍽️';
  };

  const getMealGradient = (mealType: string) => {
    const type = mealType.toLowerCase();
    if (type.includes('breakfast'))
      return 'from-orange-50 to-yellow-50 border-orange-200';
    if (type.includes('lunch'))
      return 'from-green-50 to-emerald-50 border-green-200';
    if (type.includes('dinner'))
      return 'from-blue-50 to-indigo-50 border-blue-200';
    if (type.includes('snack'))
      return 'from-purple-50 to-pink-50 border-purple-200';
    return 'from-gray-50 to-slate-50 border-gray-200';
  };

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border-2 bg-gradient-to-br ${getMealGradient(
        meal.meal
      )} shadow-lg hover:shadow-xl transition-all duration-300`}
    >
      {/* Modern Header with Gradient */}
      <div className='relative p-6 pb-4'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-4'>
            <div className='flex items-center justify-center w-16 h-16 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg'>
              <span className='text-3xl'>{getMealIcon(meal.meal)}</span>
            </div>
            <div>
              <h3 className='text-2xl font-bold capitalize text-gray-900 mb-1'>
                {meal.meal}
              </h3>
              {meal.suggested_time && (
                <div className='flex items-center gap-2 text-gray-600'>
                  <Clock className='h-4 w-4' />
                  <span className='text-sm font-medium'>
                    {meal.suggested_time}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className='text-right'>
            <div className='bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2 shadow-md'>
              <div className='text-2xl font-bold text-primary'>
                {Math.round(selectedNutrition.calories)}
              </div>
              <div className='text-xs text-gray-600'>calories selected</div>
            </div>
            <p className='text-xs text-gray-500 mt-2'>
              {meal.recipes.length} option{meal.recipes.length > 1 ? 's' : ''}{' '}
              available
            </p>
          </div>
        </div>

        {/* Enhanced Nutrition Summary */}
        {selectedNutrition.calories > 0 && (
          <div className='mt-6 grid grid-cols-4 gap-3'>
            <div className='bg-white/70 backdrop-blur-sm rounded-xl p-3 text-center shadow-sm'>
              <div className='text-lg font-bold text-emerald-600'>
                {Math.round(selectedNutrition.protein)}g
              </div>
              <div className='text-xs text-gray-600'>Protein</div>
            </div>
            <div className='bg-white/70 backdrop-blur-sm rounded-xl p-3 text-center shadow-sm'>
              <div className='text-lg font-bold text-blue-600'>
                {Math.round(selectedNutrition.carbs)}g
              </div>
              <div className='text-xs text-gray-600'>Carbs</div>
            </div>
            <div className='bg-white/70 backdrop-blur-sm rounded-xl p-3 text-center shadow-sm'>
              <div className='text-lg font-bold text-orange-600'>
                {Math.round(selectedNutrition.fat)}g
              </div>
              <div className='text-xs text-gray-600'>Fat</div>
            </div>
            <div className='bg-white/70 backdrop-blur-sm rounded-xl p-3 text-center shadow-sm'>
              <div className='text-lg font-bold text-purple-600'>
                {Math.round(selectedNutrition.fiber)}g
              </div>
              <div className='text-xs text-gray-600'>Fiber</div>
            </div>
          </div>
        )}
      </div>

      {/* Modern Recipe Grid */}
      <div className='px-6 pb-6'>
        <div className='grid gap-4'>
          {meal.recipes.map((recipe, recipeIndex) => {
            const recipeKey = `${meal.meal}_${recipe.Name}`;
            const isSelected =
              selectedRecipes[recipeKey] || completedMeals.includes(recipeKey);

            return (
              <div
                key={recipeIndex}
                className={`group relative overflow-hidden rounded-xl border-2 transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? 'border-primary bg-primary/5 shadow-lg scale-[1.02]'
                    : 'border-white/50 bg-white/40 hover:border-primary/30 hover:bg-white/60 hover:shadow-md'
                }`}
                onClick={() => onRecipeClick?.(recipe, meal.meal)}
              >
                <div className='flex items-center gap-4 p-4'>
                  {/* Selection Indicator */}
                  <div
                    className='flex-shrink-0 cursor-pointer z-10'
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRecipeToggle(recipe);
                    }}
                  >
                    <div
                      className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                        isSelected
                          ? 'border-primary bg-primary text-white'
                          : 'border-gray-300 bg-white hover:border-primary'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className='h-5 w-5' />}
                    </div>
                  </div>

                  {/* Enhanced Recipe Image */}
                  <div className='flex-shrink-0'>
                    <div className='w-24 h-24 rounded-xl overflow-hidden shadow-md bg-white'>
                      <img
                        src={
                          recipe.Images ||
                          `/placeholder.svg?height=96&width=96&query=${
                            encodeURIComponent(recipe.Name + ' food recipe') ||
                            '/placeholder.svg'
                          }`
                        }
                        alt={recipe.Name}
                        className='w-full h-full object-cover group-hover:scale-110 transition-transform duration-300'
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = `/placeholder.svg?height=96&width=96&query=${encodeURIComponent(
                            recipe.Name + ' food recipe'
                          )}`;
                        }}
                      />
                    </div>
                  </div>

                  {/* Enhanced Recipe Details */}
                  <div className='flex-1 min-w-0'>
                    <h5 className='font-bold text-gray-900 text-lg mb-2 truncate group-hover:text-primary transition-colors'>
                      {recipe.Name}
                    </h5>

                    {/* Modern Nutrition Pills */}
                    <div className='flex flex-wrap gap-2 mb-3'>
                      <div className='bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-medium'>
                        {Math.round(recipe.Calories)} cal
                      </div>
                      <div className='bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium'>
                        {Math.round(recipe.ProteinContent)}g protein
                      </div>
                      <div className='bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-medium'>
                        {Math.round(recipe.CarbohydrateContent)}g carbs
                      </div>
                    </div>

                    {/* Time and Serving Info */}
                    <div className='flex items-center gap-4 text-xs text-gray-600'>
                      {recipe.PrepTime && (
                        <div className='flex items-center gap-1'>
                          <Clock className='h-3 w-3' />
                          <span>
                            Prep: {formatISODuration(recipe.PrepTime)}
                          </span>
                        </div>
                      )}
                      {recipe.CookTime && (
                        <div className='flex items-center gap-1'>
                          <Clock className='h-3 w-3' />
                          <span>
                            Cook: {formatISODuration(recipe.CookTime)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className='flex-shrink-0'>
                    <Badge
                      variant={isSelected ? 'default' : 'secondary'}
                      className={`${
                        isSelected ? 'bg-primary' : 'bg-gray-200 text-gray-700'
                      } transition-all`}
                    >
                      {isSelected ? 'Selected' : 'Available'}
                    </Badge>
                  </div>
                </div>

                {/* Hover Effect Overlay */}
                <div className='absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none' />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
