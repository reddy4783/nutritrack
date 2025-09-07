'use client';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Clock,
  Users,
  ChefHat,
  ExternalLink,
  CheckCircle2,
  X,
  Star,
} from 'lucide-react';
import { formatISODuration, submitRecipeRating } from '@/lib/recipe-api';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useAuth } from '@/hooks/use-auth';

interface RecipeDrawerProps {
  recipe: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMarkComplete: () => void;
  onRemoveComplete?: () => void;
  isCompleted?: boolean;
}

export function RecipeDrawer({
  recipe,
  open,
  onOpenChange,
  onMarkComplete,
  onRemoveComplete,
  isCompleted,
}: RecipeDrawerProps) {
  const { user } = useAuth();
  const [ratingOpen, setRatingOpen] = useState(false);
  const [rating, setRating] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!recipe) return null;

  const ingredients = Array.isArray(recipe.RecipeIngredientParts)
    ? recipe.RecipeIngredientParts
    : typeof recipe.RecipeIngredientParts === 'string'
    ? recipe.RecipeIngredientParts.split(',').map((i: string) => i.trim())
    : [];

  const instructions = Array.isArray(recipe.RecipeInstructions)
    ? recipe.RecipeInstructions
    : typeof recipe.RecipeInstructions === 'string'
    ? recipe.RecipeInstructions.split('\n').filter((i: string) => i.trim())
    : [];

  // OPEN rating dialog instead of immediately closing the sheet
  const handleMarkComplete = () => {
    setRating(0);
    setErrorMsg(null);
    setRatingOpen(true);
  };

  const handleRatingSubmit = async () => {
    if (!user?.uid) return;
    if (rating < 1 || rating > 5) {
      setErrorMsg('Please choose a rating from 1 to 5.');
      return;
    }
    try {
      setSubmitting(true);
      setErrorMsg(null);
      // Persist rating
      await submitRecipeRating(String(recipe.Name || 'Unknown Recipe'), rating);
      // Mark complete (your existing flow) and close UI
      onMarkComplete();
      setRatingOpen(false);
      onOpenChange(false);
    } catch (e: any) {
      setErrorMsg(e?.message || 'Failed to submit rating');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveComplete = () => {
    if (onRemoveComplete) {
      onRemoveComplete();
      onOpenChange(false);
    }
  };

  return (
    <>
      <Sheet
        open={open}
        onOpenChange={onOpenChange}
      >
        <SheetContent
          side='right'
          className='w-full sm:max-w-[600px] overflow-y-auto bg-gradient-to-br from-white to-gray-50'
        >
          <SheetHeader className='space-y-6 pb-6 border-b border-gray-100'>
            <div className='flex items-start justify-between'>
              <div className='flex-1'>
                <SheetTitle className='text-3xl font-bold text-gray-900 leading-tight pr-8'>
                  {recipe.Name}
                </SheetTitle>
                <SheetDescription className='text-lg text-gray-600 mt-2'>
                  Complete recipe details and cooking instructions
                </SheetDescription>
              </div>
            </div>

            {/* Image */}
            <div className='relative aspect-video bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl overflow-hidden shadow-xl'>
              <img
                src={
                  recipe.Images ||
                  `/placeholder.svg?height=400&width=700&query=${encodeURIComponent(
                    (recipe.Name || '') + ' food recipe'
                  )}`
                }
                alt={recipe.Name}
                className='w-full h-full object-cover'
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = `/placeholder.svg?height=400&width=700&query=${encodeURIComponent(
                    (recipe.Name || '') + ' food recipe'
                  )}`;
                }}
              />
              <div className='absolute inset-0 bg-gradient-to-t from-black/20 to-transparent' />
            </div>
          </SheetHeader>

          <div className='space-y-8 mt-8'>
            {/* Quick info */}
            <div className='grid grid-cols-3 gap-4'>
              {recipe.PrepTime && (
                <div className='bg-white rounded-xl p-4 shadow-sm border border-gray-100'>
                  <div className='flex items-center gap-3'>
                    <div className='w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center'>
                      <Clock className='h-5 w-5 text-blue-600' />
                    </div>
                    <div>
                      <div className='text-sm text-gray-600'>Prep Time</div>
                      <div className='font-semibold text-gray-900'>
                        {formatISODuration(recipe.PrepTime)}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {recipe.CookTime && (
                <div className='bg-white rounded-xl p-4 shadow-sm border border-gray-100'>
                  <div className='flex items-center gap-3'>
                    <div className='w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center'>
                      <ChefHat className='h-5 w-5 text-orange-600' />
                    </div>
                    <div>
                      <div className='text-sm text-gray-600'>Cook Time</div>
                      <div className='font-semibold text-gray-900'>
                        {formatISODuration(recipe.CookTime)}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {recipe.RecipeServings && (
                <div className='bg-white rounded-xl p-4 shadow-sm border border-gray-100'>
                  <div className='flex items-center gap-3'>
                    <div className='w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center'>
                      <Users className='h-5 w-5 text-green-600' />
                    </div>
                    <div>
                      <div className='text-sm text-gray-600'>Servings</div>
                      <div className='font-semibold text-gray-900'>
                        {recipe.RecipeServings}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Nutrition */}
            <div className='bg-white rounded-2xl p-6 shadow-lg border border-gray-100'>
              <h3 className='text-xl font-bold text-gray-900 mb-4 flex items-center gap-2'>
                <div className='w-6 h-6 bg-emerald-100 rounded-lg flex items-center justify-center'>
                  <span className='text-emerald-600 text-sm'>📊</span>
                </div>
                Nutrition Facts
              </h3>
              <div className='grid grid-cols-2 gap-4'>
                <div className='bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-4 text-center border border-emerald-200'>
                  <div className='text-3xl font-bold text-emerald-700'>
                    {Math.round(recipe.Calories || 0)}
                  </div>
                  <div className='text-sm text-emerald-600 font-medium'>
                    Calories
                  </div>
                </div>
                <div className='bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 text-center border border-blue-200'>
                  <div className='text-3xl font-bold text-blue-700'>
                    {Math.round(recipe.ProteinContent || 0)}g
                  </div>
                  <div className='text-sm text-blue-600 font-medium'>
                    Protein
                  </div>
                </div>
                <div className='bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 text-center border border-orange-200'>
                  <div className='text-3xl font-bold text-orange-700'>
                    {Math.round(recipe.CarbohydrateContent || 0)}g
                  </div>
                  <div className='text-sm text-orange-600 font-medium'>
                    Carbs
                  </div>
                </div>
                <div className='bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 text-center border border-purple-200'>
                  <div className='text-3xl font-bold text-purple-700'>
                    {Math.round(recipe.FatContent || 0)}g
                  </div>
                  <div className='text-sm text-purple-600 font-medium'>Fat</div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Ingredients */}
            {ingredients.length > 0 && (
              <div className='bg-white rounded-2xl p-6 shadow-lg border border-gray-100'>
                <h3 className='text-xl font-bold text-gray-900 mb-4 flex items-center gap-2'>
                  <div className='w-6 h-6 bg-orange-100 rounded-lg flex items-center justify-center'>
                    <ChefHat className='h-4 w-4 text-orange-600' />
                  </div>
                  Ingredients ({ingredients.length})
                </h3>
                <div className='grid gap-3'>
                  {ingredients.map((ingredient: string, index: number) => (
                    <div
                      key={index}
                      className='flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors'
                    >
                      <div className='w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0'>
                        <span className='text-white text-xs font-bold'>
                          {index + 1}
                        </span>
                      </div>
                      <span className='text-gray-800 font-medium'>
                        {ingredient}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            {/* Instructions */}
            {instructions.length > 0 && (
              <div className='bg-white rounded-2xl p-6 shadow-lg border border-gray-100'>
                <h3 className='text-xl font-bold text-gray-900 mb-4 flex items-center gap-2'>
                  <div className='w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center'>
                    <span className='text-blue-600 text-sm'>📝</span>
                  </div>
                  Cooking Instructions
                </h3>
                <div className='space-y-4'>
                  {instructions.map((instruction: string, index: number) => (
                    <div
                      key={index}
                      className='flex gap-4 p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100'
                    >
                      <div className='w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0'>
                        <span className='text-white text-sm font-bold'>
                          {index + 1}
                        </span>
                      </div>
                      <p className='text-gray-800 leading-relaxed font-medium'>
                        {instruction}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            {/* Why this recipe */}
            {Array.isArray(recipe.why) && recipe.why.length > 0 && (
              <div className='bg-white rounded-2xl p-6 shadow-lg border border-gray-100'>
                <h3 className='text-xl font-bold text-gray-900 mb-4 flex items-center gap-2'>
                  <div className='w-6 h-6 bg-indigo-100 rounded-lg flex items-center justify-center'>
                    <span className='text-indigo-600 text-sm'>💡</span>
                  </div>
                  Why this recipe?
                </h3>
                <ul className='space-y-3'>
                  {recipe.why.map((reason: string, idx: number) => (
                    <li
                      key={idx}
                      className='flex items-start gap-3 p-3 bg-indigo-50 rounded-lg border border-indigo-100'
                    >
                      <div className='w-6 h-6 bg-indigo-500 text-white flex items-center justify-center rounded-full flex-shrink-0'>
                        {idx + 1}
                      </div>
                      <p className='text-gray-800 font-medium leading-snug'>
                        {reason}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className='space-y-4 pt-6 border-t border-gray-100'>
              {recipe.youtube_link && (
                <Button
                  variant='outline'
                  className='w-full h-14 text-lg bg-white hover:bg-red-50 border-red-200 hover:border-red-300'
                  asChild
                >
                  <a
                    href={recipe.youtube_link}
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    <div className='flex items-center gap-3'>
                      <div className='w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center'>
                        <ExternalLink className='h-4 w-4 text-red-600' />
                      </div>
                      <span className='text-red-700 font-semibold'>
                        Watch Cooking Video
                      </span>
                    </div>
                  </a>
                </Button>
              )}

              {isCompleted ? (
                <Button
                  onClick={handleRemoveComplete}
                  variant='destructive'
                  className='w-full h-16 text-lg bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-lg'
                >
                  <div className='flex items-center gap-3'>
                    <X className='h-6 w-6' />
                    <span className='font-semibold'>Remove This Food</span>
                  </div>
                </Button>
              ) : (
                <Button
                  onClick={handleMarkComplete}
                  className='w-full h-16 text-lg bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-lg'
                >
                  <div className='flex items-center gap-3'>
                    <CheckCircle2 className='h-6 w-6' />
                    <span className='font-semibold'>
                      Mark as Have This Food Now
                    </span>
                  </div>
                </Button>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Rating dialog */}
      <Dialog
        open={ratingOpen}
        onOpenChange={(v) => !submitting && setRatingOpen(v)}
      >
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Rate this recipe</DialogTitle>
            <DialogDescription>
              How did you like “{recipe?.Name}”?
            </DialogDescription>
          </DialogHeader>
          <div className='flex items-center justify-center gap-2 py-4'>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type='button'
                onClick={() => setRating(n)}
                disabled={submitting}
                className='p-1'
                aria-label={`Rate ${n} star${n > 1 ? 's' : ''}`}
              >
                <Star
                  className={`h-8 w-8 transition ${
                    n <= rating
                      ? 'text-yellow-500 fill-yellow-500'
                      : 'text-gray-300'
                  }`}
                />
              </button>
            ))}
          </div>
          {errorMsg && (
            <p className='text-sm text-destructive text-center'>{errorMsg}</p>
          )}
          <div className='flex justify-end gap-2 pt-2'>
            <Button
              variant='outline'
              onClick={() => setRatingOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleRatingSubmit}
              disabled={submitting || rating < 1}
            >
              {submitting ? 'Saving…' : 'Submit Rating'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
