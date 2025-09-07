'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Target, CheckCircle2, Star, Utensils } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { SevenDayPlan } from '@/types/dashboard-models';
import { DashboardAPI } from '@/lib/dashboard-api';
import { useAuth } from '@/hooks/use-auth';

interface PlanSelectionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectPlan: (plan: SevenDayPlan, startDate: string) => void;
}

export function PlanSelectionModal({
  open,
  onOpenChange,
  onSelectPlan,
}: PlanSelectionModalProps) {
  const { user } = useAuth();

  // 1) User picks this first
  const [selectedMealsPerDay, setSelectedMealsPerDay] = useState<number | null>(
    null
  );

  // 2) Fetch/lock state
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [tabsLocked, setTabsLocked] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  // 3) Data
  const [plans, setPlans] = useState<{ [key: number]: SevenDayPlan }>({});
  const [selectedPlan, setSelectedPlan] = useState<SevenDayPlan | null>(null);

  // 4) Activate state
  const [startDate, setStartDate] = useState('');
  const [activating, setActivating] = useState(false);

  useEffect(() => {
    if (open) {
      // default start date = tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setStartDate(tomorrow.toISOString().split('T')[0]);

      // reset state on open
      setSelectedMealsPerDay(null);
      setSelectedPlan(null);
      setPlans({});
      setPlanError(null);
      setLoadingPlan(false);
      setTabsLocked(false);
    }
  }, [open]);

  // Call API only when the user clicks the "Fetch Plan" button
  const fetchPlanOnce = async () => {
    if (!user?.uid || selectedMealsPerDay == null) return;
    if (plans[selectedMealsPerDay]) {
      // already cached (e.g., user fetched before closing modal) — still lock after using cache
      setSelectedPlan(plans[selectedMealsPerDay]);
      setTabsLocked(true);
      return;
    }
    setLoadingPlan(true);
    setPlanError(null);
    try {
      const plan = await DashboardAPI.getPlanOptions(
        user.uid,
        selectedMealsPerDay
      );
      setPlans((prev) => ({ ...prev, [selectedMealsPerDay]: plan }));
      setSelectedPlan(plan);
      setTabsLocked(true); // lock after a successful fetch
    } catch (err) {
      console.error('Failed to load plan:', err);
      setPlanError(
        err instanceof Error ? err.message : 'Failed to load meal plan'
      );
      setSelectedPlan(null);
      setTabsLocked(false); // keep unlocked so they can switch choice
    } finally {
      setLoadingPlan(false);
    }
  };

  const handleSelectPlan = async () => {
    if (!selectedPlan || !startDate) return;
    setActivating(true);
    try {
      await onSelectPlan(selectedPlan, startDate);
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to select plan:', error);
    } finally {
      setActivating(false);
    }
  };

  const calculatePlanStats = (plan: SevenDayPlan) => {
    if (!plan || !plan.days)
      return { totalMeals: 0, avgCalories: 0, totalRecipes: 0, duration: 0 };

    const totalMeals = plan.days.reduce(
      (sum, day) => sum + (day.meals ? day.meals.length : 0),
      0
    );
    const avgCalories =
      plan.days.reduce((sum, day) => sum + (day.target_calories || 0), 0) /
      plan.days.length;
    const totalRecipes = plan.days.reduce(
      (sum, day) =>
        sum +
        (day.meals
          ? day.meals.reduce(
              (mealSum, meal) =>
                mealSum + (meal.recipes ? meal.recipes.length : 0),
              0
            )
          : 0),
      0
    );

    return {
      totalMeals,
      avgCalories: Math.round(avgCalories),
      totalRecipes,
      duration: plan.days.length,
    };
  };

  const isTriggerDisabled = (value: number) =>
    // Once locked, prevent switching to *other* tabs
    tabsLocked && selectedMealsPerDay !== value;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className='max-w-5xl max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <Calendar className='h-5 w-5' />
            Select Your 7-Day Meal Plan
          </DialogTitle>
          <DialogDescription>
            1) Choose meals/day → 2) Click <b>Fetch Plan</b> → 3) Set start date
            & activate.
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-6'>
          {/* 1) Meal frequency picker */}
          <div className='space-y-4'>
            <h3 className='text-lg font-semibold'>
              Choose Your Meal Frequency
            </h3>
            <Tabs
              value={
                selectedMealsPerDay ? String(selectedMealsPerDay) : undefined
              }
              onValueChange={(value) => {
                if (tabsLocked) return; // lock prevents switching
                setSelectedMealsPerDay(Number(value));
                setSelectedPlan(null);
                setPlanError(null);
              }}
            >
              <TabsList className='grid w-full grid-cols-3'>
                <TabsTrigger
                  value='3'
                  className='flex items-center gap-2'
                  disabled={isTriggerDisabled(3)}
                >
                  <Utensils className='h-4 w-4' />3 Meals/Day
                </TabsTrigger>
                <TabsTrigger
                  value='4'
                  className='flex items-center gap-2'
                  disabled={isTriggerDisabled(4)}
                >
                  <Utensils className='h-4 w-4' />4 Meals/Day
                </TabsTrigger>
                <TabsTrigger
                  value='5'
                  className='flex items-center gap-2'
                  disabled={isTriggerDisabled(5)}
                >
                  <Utensils className='h-4 w-4' />5 Meals/Day
                </TabsTrigger>
              </TabsList>

              {[3, 4, 5].map((mealsPerDay) => (
                <TabsContent
                  key={mealsPerDay}
                  value={String(mealsPerDay)}
                >
                  {/* Fetch button shows only after user picked this tab AND plan not yet locked */}
                  {selectedMealsPerDay === mealsPerDay && !tabsLocked && (
                    <div className='flex items-center gap-3 py-4'>
                      <Button
                        onClick={fetchPlanOnce}
                        disabled={loadingPlan || selectedMealsPerDay == null}
                      >
                        {loadingPlan ? 'Fetching…' : 'Fetch Plan'}
                      </Button>
                      {planError && (
                        <span className='text-destructive text-sm'>
                          {planError}
                        </span>
                      )}
                    </div>
                  )}

                  {/* After fetch (and locked), show the plan card */}
                  {tabsLocked &&
                    plans[mealsPerDay] &&
                    selectedMealsPerDay === mealsPerDay && (
                      <Card className='ring-2 ring-primary border-primary'>
                        <CardHeader>
                          <div className='flex items-start justify-between'>
                            <div>
                              <CardTitle className='flex items-center gap-2'>
                                <Star className='h-5 w-5 text-primary' />
                                {mealsPerDay} Meals Per Day Plan
                                <CheckCircle2 className='h-5 w-5 text-primary' />
                              </CardTitle>
                              <CardDescription>
                                {mealsPerDay === 3 &&
                                  'Traditional 3-meal structure with breakfast, lunch, and dinner'}
                                {mealsPerDay === 4 &&
                                  'Balanced approach with 3 main meals plus 1 healthy snack'}
                                {mealsPerDay === 5 &&
                                  'Frequent eating with 3 main meals and 2 nutritious snacks'}
                              </CardDescription>
                            </div>
                            <Badge variant='secondary'>Locked</Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          {(() => {
                            const stats = calculatePlanStats(
                              plans[mealsPerDay]
                            );
                            return (
                              <div className='grid grid-cols-2 md:grid-cols-4 gap-4 mb-4'>
                                <div className='text-center'>
                                  <div className='text-2xl font-bold text-primary'>
                                    {stats.duration}
                                  </div>
                                  <div className='text-sm text-muted-foreground'>
                                    Days
                                  </div>
                                </div>
                                <div className='text-center'>
                                  <div className='text-2xl font-bold'>
                                    {stats.totalMeals}
                                  </div>
                                  <div className='text-sm text-muted-foreground'>
                                    Total Meals
                                  </div>
                                </div>
                                <div className='text-center'>
                                  <div className='text-2xl font-bold text-primary'>
                                    {stats.avgCalories}
                                  </div>
                                  <div className='text-sm text-muted-foreground'>
                                    Avg Calories
                                  </div>
                                </div>
                                <div className='text-center'>
                                  <div className='text-2xl font-bold text-chart-3'>
                                    {stats.totalRecipes}
                                  </div>
                                  <div className='text-sm text-muted-foreground'>
                                    Recipe Options
                                  </div>
                                </div>
                              </div>
                            );
                          })()}

                          <div className='border-t pt-4'>
                            <h4 className='font-medium mb-3'>Plan Preview</h4>
                            <div className='grid gap-2 max-h-40 overflow-y-auto'>
                              {plans[mealsPerDay].days &&
                                plans[mealsPerDay].days
                                  .slice(0, 3)
                                  .map((day) => (
                                    <div
                                      key={day.day}
                                      className='flex items-center justify-between text-sm'
                                    >
                                      <span className='font-medium'>
                                        Day {day.day}
                                      </span>
                                      <div className='flex items-center gap-4'>
                                        <span className='text-muted-foreground'>
                                          {day.meals ? day.meals.length : 0}{' '}
                                          meals •{' '}
                                          {Math.round(day.target_calories || 0)}{' '}
                                          cal
                                        </span>
                                        <div className='flex items-center gap-1'>
                                          {day.meals &&
                                            day.meals
                                              .slice(0, 3)
                                              .map((meal, idx) => (
                                                <Badge
                                                  key={idx}
                                                  variant='outline'
                                                  className='text-xs'
                                                >
                                                  {meal.meal}
                                                </Badge>
                                              ))}
                                          {day.meals &&
                                            day.meals.length > 3 && (
                                              <span className='text-xs text-muted-foreground'>
                                                ...
                                              </span>
                                            )}
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                              {plans[mealsPerDay].days &&
                                plans[mealsPerDay].days.length > 3 && (
                                  <div className='text-center text-sm text-muted-foreground'>
                                    ... and {plans[mealsPerDay].days.length - 3}{' '}
                                    more days
                                  </div>
                                )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                </TabsContent>
              ))}
            </Tabs>
          </div>

          {/* 3) Start Date + expectations (only after plan is fetched & locked) */}
          {tabsLocked && selectedPlan && (
            <div className='space-y-4'>
              <h3 className='text-lg font-semibold'>Plan Details</h3>
              <div className='grid gap-4'>
                <div>
                  <Label htmlFor='start-date'>Start Date</Label>
                  <Input
                    id='start-date'
                    type='date'
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className='w-full'
                  />
                  <p className='text-sm text-muted-foreground mt-1'>
                    Your plan will run for 7 days starting from this date
                  </p>
                </div>

                <div className='bg-muted/50 rounded-lg p-4'>
                  <h4 className='font-medium mb-2 flex items-center gap-2'>
                    <Target className='h-4 w-4' />
                    What to Expect
                  </h4>
                  <ul className='text-sm text-muted-foreground space-y-1'>
                    <li>
                      • Daily meal recommendations will come from your selected
                      plan
                    </li>
                    <li>
                      • Track your progress with individual recipe selection and
                      calorie intake
                    </li>
                    <li>
                      • Get personalized recipes based on your dietary
                      preferences
                    </li>
                    <li>
                      • Build healthy eating habits with consistent meal timing
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className='flex justify-end gap-3 pt-4 border-t'>
            <Button
              variant='outline'
              onClick={() => onOpenChange(false)}
              disabled={activating}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSelectPlan}
              disabled={
                !tabsLocked || !selectedPlan || !startDate || activating
              }
              className='bg-primary hover:bg-primary/90'
            >
              {activating
                ? 'Activating Plan...'
                : 'Select This Diet Plan for a Week'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
