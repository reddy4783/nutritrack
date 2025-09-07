'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Utensils, Clock, Target } from 'lucide-react';
import type { MealRecommendation } from '@/types/dashboard-models';
import { dashboardUtils } from '@/lib/dashboard-api';

interface MealCompletionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  meal: MealRecommendation | null;
  onComplete: (
    mealName: string,
    calories: number,
    notes?: string
  ) => Promise<void>;
}

export function MealCompletionDialog({
  open,
  onOpenChange,
  meal,
  onComplete,
}: MealCompletionDialogProps) {
  const [portionSize, setPortionSize] = useState(1);
  const [actualCalories, setActualCalories] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  if (!meal) return null;

  const recipe = meal.recipes[0];
  const baseCalories = meal.recipes.reduce((sum, r) => sum + r.Calories, 0);
  const adjustedCalories = Math.round(baseCalories * portionSize);
  const finalCalories = actualCalories
    ? Number(actualCalories)
    : adjustedCalories;

  const handleComplete = async () => {
    setLoading(true);
    try {
      await onComplete(meal.meal, finalCalories, notes || undefined);
      onOpenChange(false);
      // Reset form
      setPortionSize(1);
      setActualCalories('');
      setNotes('');
    } catch (error) {
      console.error('Failed to complete meal:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className='max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <Utensils className='h-5 w-5' />
            Complete {meal.meal}
          </DialogTitle>
          <DialogDescription>
            Track your meal completion and calorie intake
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-6'>
          {/* Meal Info */}
          <div className='space-y-3'>
            <div className='flex items-center justify-between'>
              <h3 className='font-medium capitalize'>{meal.meal}</h3>
              {meal.suggested_time && (
                <Badge
                  variant='outline'
                  className='flex items-center gap-1'
                >
                  <Clock className='h-3 w-3' />
                  {dashboardUtils.formatMealTime(meal.suggested_time)}
                </Badge>
              )}
            </div>

            {recipe && (
              <div className='bg-muted/50 rounded-lg p-3'>
                <h4 className='font-medium text-sm mb-2'>{recipe.Name}</h4>
                <div className='grid grid-cols-2 gap-2 text-xs'>
                  <div>
                    Protein: {Math.round(recipe.ProteinContent * portionSize)}g
                  </div>
                  <div>
                    Carbs:{' '}
                    {Math.round(recipe.CarbohydrateContent * portionSize)}g
                  </div>
                  <div>Fat: {Math.round(recipe.FatContent * portionSize)}g</div>
                  <div>
                    Fiber: {Math.round(recipe.FiberContent * portionSize)}g
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Portion Size */}
          <div className='space-y-2'>
            <Label htmlFor='portion-size'>Portion Size</Label>
            <div className='flex items-center gap-2'>
              <Button
                variant='outline'
                size='sm'
                onClick={() =>
                  setPortionSize(Math.max(0.25, portionSize - 0.25))
                }
                disabled={portionSize <= 0.25}
              >
                -
              </Button>
              <Input
                id='portion-size'
                type='number'
                value={portionSize}
                onChange={(e) =>
                  setPortionSize(Math.max(0.25, Number(e.target.value) || 1))
                }
                step='0.25'
                min='0.25'
                max='3'
                className='text-center'
              />
              <Button
                variant='outline'
                size='sm'
                onClick={() => setPortionSize(Math.min(3, portionSize + 0.25))}
                disabled={portionSize >= 3}
              >
                +
              </Button>
            </div>
            <p className='text-xs text-muted-foreground'>
              Estimated calories: {adjustedCalories} cal
            </p>
          </div>

          {/* Actual Calories Override */}
          <div className='space-y-2'>
            <Label htmlFor='actual-calories'>Actual Calories (Optional)</Label>
            <Input
              id='actual-calories'
              type='number'
              placeholder={`Leave empty to use ${adjustedCalories} cal`}
              value={actualCalories}
              onChange={(e) => setActualCalories(e.target.value)}
              min='0'
              max='2000'
            />
            <p className='text-xs text-muted-foreground'>
              Override the estimated calories if you know the exact amount
            </p>
          </div>

          {/* Notes */}
          <div className='space-y-2'>
            <Label htmlFor='notes'>Notes (Optional)</Label>
            <Textarea
              id='notes'
              placeholder='How did you feel? Any modifications made?'
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          {/* Summary */}
          <div className='bg-primary/5 border border-primary/20 rounded-lg p-3'>
            <div className='flex items-center justify-between'>
              <span className='font-medium'>Total Calories:</span>
              <Badge
                variant='default'
                className='flex items-center gap-1'
              >
                <Target className='h-3 w-3' />
                {finalCalories} cal
              </Badge>
            </div>
          </div>

          {/* Actions */}
          <div className='flex justify-end gap-3'>
            <Button
              variant='outline'
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleComplete}
              disabled={loading}
              className='bg-primary hover:bg-primary/90'
            >
              {loading ? 'Completing...' : 'Mark as Complete'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
