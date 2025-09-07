'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  Circle,
  Eye,
  TrendingUp,
  Target,
} from 'lucide-react';
import type { SevenDayPlan } from '@/types/dashboard-models';
import { RecipeDetailDialog } from './recipe-detail-dialog';
import { formatISODuration } from '@/lib/recipe-api';

interface SevenDayOverviewProps {
  plan: SevenDayPlan;
  currentDay: number;
  completedMeals: string[];
  onSelectDay: (day: number) => void;
  onCompleteMeal: (mealName: string, recipe: any) => void;
}

export function SevenDayOverview({
  plan,
  currentDay,
  completedMeals,
  onSelectDay,
  onCompleteMeal,
}: SevenDayOverviewProps) {
  const [selectedDay, setSelectedDay] = useState(currentDay);
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null);
  const [showRecipeDialog, setShowRecipeDialog] = useState(false);

  const handleRecipeClick = (recipe: any) => {
    setSelectedRecipe(recipe);
    setShowRecipeDialog(true);
  };

  const getDayData = (dayNumber: number) => {
    if (!plan || !plan.days || !Array.isArray(plan.days)) {
      return null;
    }
    return plan.days.find((day) => day.day === dayNumber);
  };

  const getMealCompletionStatus = (dayNumber: number, mealName: string) => {
    return completedMeals.includes(`day_${dayNumber}_${mealName}`);
  };

  const getDayCompletionPercentage = (dayNumber: number) => {
    const dayData = getDayData(dayNumber);
    if (!dayData || !dayData.meals) return 0;

    const totalMeals = dayData.meals.length;
    const completedCount = dayData.meals.filter((meal) =>
      getMealCompletionStatus(dayNumber, meal.meal)
    ).length;

    return Math.round((completedCount / totalMeals) * 100);
  };

  const getDayNutritionAnalysis = (dayNumber: number) => {
    const dayData = getDayData(dayNumber);
    if (!dayData || !dayData.meals) return null;

    const totalNutrition = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
    };

    dayData.meals.forEach((meal) => {
      if (meal.recipes) {
        meal.recipes.forEach((recipe) => {
          totalNutrition.calories += recipe.Calories || 0;
          totalNutrition.protein += recipe.ProteinContent || 0;
          totalNutrition.carbs += recipe.CarbohydrateContent || 0;
          totalNutrition.fat += recipe.FatContent || 0;
          totalNutrition.fiber += recipe.FiberContent || 0;
        });
      }
    });

    return totalNutrition;
  };

  const getWeeklyNutritionSummary = () => {
    const weeklyTotals = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
    };

    for (let day = 1; day <= 7; day++) {
      const dayNutrition = getDayNutritionAnalysis(day);
      if (dayNutrition) {
        weeklyTotals.calories += dayNutrition.calories;
        weeklyTotals.protein += dayNutrition.protein;
        weeklyTotals.carbs += dayNutrition.carbs;
        weeklyTotals.fat += dayNutrition.fat;
        weeklyTotals.fiber += dayNutrition.fiber;
      }
    }

    return {
      daily: {
        calories: Math.round(weeklyTotals.calories / 7),
        protein: Math.round(weeklyTotals.protein / 7),
        carbs: Math.round(weeklyTotals.carbs / 7),
        fat: Math.round(weeklyTotals.fat / 7),
        fiber: Math.round(weeklyTotals.fiber / 7),
      },
      weekly: weeklyTotals,
    };
  };

  const selectedDayData = getDayData(selectedDay);
  const selectedDayNutrition = getDayNutritionAnalysis(selectedDay);
  const weeklyNutrition = getWeeklyNutritionSummary();

  if (!plan || !plan.days || !Array.isArray(plan.days)) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <CalendarDays className='h-5 w-5' />
            7-Day Plan Overview
          </CardTitle>
          <CardDescription>No plan data available</CardDescription>
        </CardHeader>
        <CardContent>
          <p className='text-muted-foreground'>
            Please select a 7-day plan to view the overview.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className='overflow-hidden'>
        <CardHeader className='bg-gradient-to-r from-primary/10 to-secondary/10'>
          <CardTitle className='flex items-center gap-2 text-xl'>
            <CalendarDays className='h-6 w-6' />
            7-Day Plan Overview
          </CardTitle>
          <CardDescription className='text-base'>
            Comprehensive weekly meal plan with detailed nutrition analysis and
            recipe information
          </CardDescription>
        </CardHeader>
        <CardContent className='p-6'>
          <div className='mb-8 p-6 bg-gradient-to-r from-muted/50 to-muted/30 rounded-xl'>
            <div className='flex items-center justify-between mb-4'>
              <h3 className='text-lg font-semibold flex items-center gap-2'>
                <TrendingUp className='h-5 w-5' />
                Weekly Nutrition Summary
              </h3>
              <Badge
                variant='outline'
                className='text-sm'
              >
                7-Day Average
              </Badge>
            </div>
          </div>

          <Tabs
            value={selectedDay.toString()}
            onValueChange={(value) => setSelectedDay(Number.parseInt(value))}
          >
            {/* Day Navigation */}
            <div className='flex items-center justify-between mb-6'>
              <Button
                variant='outline'
                size='sm'
                onClick={() => setSelectedDay(Math.max(1, selectedDay - 1))}
                disabled={selectedDay === 1}
                className='hover:bg-primary/10'
              >
                <ChevronLeft className='h-4 w-4' />
                Previous
              </Button>

              <TabsList className='grid grid-cols-7 w-full max-w-md bg-muted/50'>
                {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                  <TabsTrigger
                    key={day}
                    value={day.toString()}
                    className='relative data-[state=active]:bg-primary data-[state=active]:text-primary-foreground w-10 h-10'
                  >
                    <div className='text-center'>
                      <div className='text-xs'>Day</div>
                      <div className='font-bold'>{day}</div>
                      {day === currentDay && (
                        <div className='absolute -top-1 -right-1 w-5 h-5 bg-secondary rounded-full animate-pulse' />
                      )}
                    </div>
                  </TabsTrigger>
                ))}
              </TabsList>

              <Button
                variant='outline'
                size='sm'
                onClick={() => setSelectedDay(Math.min(7, selectedDay + 1))}
                disabled={selectedDay === 7}
                className='hover:bg-primary/10'
              >
                Next
                <ChevronRight className='h-4 w-4' />
              </Button>
            </div>

            {/* Enhanced Day Progress Overview */}
            <div className='grid grid-cols-7 gap-3 mb-8'>
              {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                const completion = getDayCompletionPercentage(day);
                const isCurrentDay = day === currentDay;
                const isSelectedDay = day === selectedDay;
                const dayData = getDayData(day);
                const dayNutrition = getDayNutritionAnalysis(day);

                return (
                  <div
                    key={day}
                    className={`p-4 rounded-xl border cursor-pointer transition-all hover:shadow-lg hover:scale-105 ${
                      isSelectedDay
                        ? 'border-primary bg-primary/10 shadow-md scale-105'
                        : isCurrentDay
                        ? 'border-secondary bg-secondary/10 shadow-sm'
                        : 'border-border bg-card hover:bg-muted/50'
                    }`}
                    onClick={() => setSelectedDay(day)}
                  >
                    <div className='text-center space-y-2'>
                      <div className='text-xs text-muted-foreground font-medium'>
                        Day {day}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Day Details */}
            {selectedDayData && (
              <TabsContent
                value={selectedDay.toString()}
                className='mt-0'
              >
                <div className='space-y-6'>
                  <div className='flex items-center justify-between p-4 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-xl'>
                    <h3 className='text-2xl font-bold flex items-center gap-3'>
                      <Target className='h-6 w-6' />
                      Day {selectedDay} -{' '}
                      {selectedDay === currentDay
                        ? 'Today'
                        : selectedDay < currentDay
                        ? 'Completed'
                        : 'Upcoming'}
                    </h3>
                    <div className='flex items-center gap-3'>
                      <Badge
                        variant='outline'
                        className='text-sm px-4 py-2'
                      >
                        {Math.round(selectedDayData.target_calories)} cal target
                      </Badge>
                    </div>
                  </div>

                  {/* {selectedDayNutrition && (
                    <div className='grid grid-cols-2 md:grid-cols-5 gap-4 p-6 bg-gradient-to-r from-muted/30 to-muted/20 rounded-xl'>
                      <div className='text-center'>
                        <div className='text-3xl font-bold text-primary'>
                          {Math.round(selectedDayNutrition.calories)}
                        </div>
                        <div className='text-sm text-muted-foreground font-medium'>
                          Calories
                        </div>
                      </div>
                      <div className='text-center'>
                        <div className='text-3xl font-bold '>
                          {Math.round(selectedDayNutrition.protein)}g
                        </div>
                        <div className='text-sm text-muted-foreground font-medium'>
                          Protein
                        </div>
                      </div>
                      <div className='text-center'>
                        <div className='text-3xl font-bold text-accent'>
                          {Math.round(selectedDayNutrition.carbs)}g
                        </div>
                        <div className='text-sm text-muted-foreground font-medium'>
                          Carbs
                        </div>
                      </div>
                      <div className='text-center'>
                        <div className='text-3xl font-bold text-chart-3'>
                          {Math.round(selectedDayNutrition.fat)}g
                        </div>
                        <div className='text-sm text-muted-foreground font-medium'>
                          Fat
                        </div>
                      </div>
                      <div className='text-center'>
                        <div className='text-3xl font-bold text-chart-4'>
                          {Math.round(selectedDayNutrition.fiber)}g
                        </div>
                        <div className='text-sm text-muted-foreground font-medium'>
                          Fiber
                        </div>
                      </div>
                    </div>
                  )} */}

                  {/* Day's Meals */}
                  <div className='grid gap-6'>
                    {selectedDayData.meals &&
                      selectedDayData.meals.map((meal, index) => {
                        const isCompleted = getMealCompletionStatus(
                          selectedDay,
                          meal.meal
                        );
                        const totalCalories = meal.recipes
                          ? meal.recipes.reduce(
                              (sum, r) => sum + (r.Calories || 0),
                              0
                            )
                          : 0;

                        return (
                          <div
                            key={index}
                            className={`border rounded-xl p-6 transition-all hover:shadow-md ${
                              isCompleted
                                ? 'bg-primary/5 border-primary shadow-sm'
                                : 'bg-card border-border hover:shadow-sm hover:border-primary/30'
                            }`}
                          >
                            <div className='flex items-center justify-between mb-4'>
                              <div className='flex items-center gap-4'>
                                {/* {isCompleted ? (
                                  <CheckCircle2 className='h-6 w-6 text-primary' />
                                ) : (
                                  <Circle className='h-6 w-6 text-muted-foreground' />
                                )} */}
                                <div>
                                  <h4 className='text-xl font-semibold capitalize'>
                                    {meal.meal}
                                  </h4>
                                  {meal.suggested_time && (
                                    <p className='text-sm text-muted-foreground flex items-center gap-2 mt-1'>
                                      <Clock className='h-4 w-4' />
                                      Suggested time: {meal.suggested_time}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className='text-right'>
                                <Badge
                                  variant={
                                    isCompleted ? 'default' : 'secondary'
                                  }
                                  className='text-lg px-4 py-2'
                                >
                                  {Math.round(totalCalories)} cal
                                </Badge>
                                <p className='text-xs text-muted-foreground mt-1'>
                                  {meal.recipes ? meal.recipes.length : 0}{' '}
                                  recipe option
                                  {meal.recipes && meal.recipes.length > 1
                                    ? 's'
                                    : ''}
                                </p>
                              </div>
                            </div>

                            {/* Enhanced Recipe Options */}
                            {meal.recipes && (
                              <div className='space-y-3'>
                                <h5 className='font-medium text-foreground flex items-center gap-2'>
                                  <Eye className='h-4 w-4' />
                                  Recipe Options (Click to view details)
                                </h5>
                                {meal.recipes.map((recipe, recipeIndex) => (
                                  <div
                                    key={recipeIndex}
                                    className='flex items-center justify-between p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-all cursor-pointer group border border-transparent hover:border-primary/30 hover:shadow-sm'
                                    onClick={() => handleRecipeClick(recipe)}
                                  >
                                    <div className='flex items-center gap-4'>
                                      <div className='w-20 h-20 bg-muted rounded-lg overflow-hidden flex-shrink-0'>
                                        <img
                                          src={
                                            recipe.Images ||
                                            `/placeholder.svg?height=80&width=80&query=${
                                              encodeURIComponent(
                                                recipe.Name + ' food recipe'
                                              ) || '/placeholder.svg'
                                            }`
                                          }
                                          alt={recipe.Name}
                                          className='w-full h-full object-cover'
                                          onError={(e) => {
                                            const target =
                                              e.target as HTMLImageElement;
                                            target.src = `/placeholder.svg?height=80&width=80&query=${encodeURIComponent(
                                              recipe.Name + ' food recipe'
                                            )}`;
                                          }}
                                        />
                                      </div>
                                      <div className='flex-1'>
                                        <div className='font-semibold text-foreground text-lg group-hover:text-primary transition-colors'>
                                          {recipe.Name}
                                        </div>
                                        <div className='flex items-center gap-4 text-sm text-muted-foreground mt-2'>
                                          <span className='bg-primary/10 px-2 py-1 rounded'>
                                            {Math.round(recipe.Calories || 0)}{' '}
                                            cal
                                          </span>
                                          <span className='bg-secondary/10 px-2 py-1 rounded'>
                                            {Math.round(
                                              recipe.ProteinContent || 0
                                            )}
                                            g protein
                                          </span>
                                          <span className='bg-accent/10 px-2 py-1 rounded'>
                                            {Math.round(
                                              recipe.CarbohydrateContent || 0
                                            )}
                                            g carbs
                                          </span>
                                          <span className='bg-chart-3/10 px-2 py-1 rounded'>
                                            {Math.round(recipe.FatContent || 0)}
                                            g fat
                                          </span>
                                        </div>
                                        {(recipe.PrepTime ||
                                          recipe.CookTime) && (
                                          <div className='flex items-center gap-2 text-xs text-muted-foreground mt-2'>
                                            <Clock className='h-3 w-3' />
                                            {recipe.PrepTime &&
                                              `Prep: ${formatISODuration(
                                                recipe.PrepTime
                                              )}`}
                                            {recipe.PrepTime &&
                                              recipe.CookTime &&
                                              ' • '}
                                            {recipe.CookTime &&
                                              `Cook: ${formatISODuration(
                                                recipe.CookTime
                                              )}`}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                    <div className='flex items-center gap-2'>
                                      <Button
                                        variant='ghost'
                                        size='sm'
                                        className='opacity-0 group-hover:opacity-100 transition-opacity bg-primary/10 hover:bg-primary/20'
                                      >
                                        <Eye className='h-4 w-4 mr-2' />
                                        View Recipe
                                      </Button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </div>
              </TabsContent>
            )}
          </Tabs>
        </CardContent>
      </Card>

      {/* Recipe Detail Dialog */}
      <RecipeDetailDialog
        recipe={selectedRecipe}
        open={showRecipeDialog}
        onOpenChange={setShowRecipeDialog}
        showMarkComplete={false}
      />
    </>
  );
}
