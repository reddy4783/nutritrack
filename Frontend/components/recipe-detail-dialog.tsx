'use client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Clock,
  Users,
  ChefHat,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { formatISODuration } from '@/lib/recipe-api';

interface RecipeDetailDialogProps {
  recipe: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMarkComplete?: () => void;
  showMarkComplete?: boolean;
}

export function RecipeDetailDialog({
  recipe,
  open,
  onOpenChange,
  onMarkComplete,
  showMarkComplete = false,
}: RecipeDetailDialogProps) {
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

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent className='max-w-4xl max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='text-2xl font-bold'>
            {recipe.Name}
          </DialogTitle>
          <DialogDescription>
            Complete recipe details and nutritional information
          </DialogDescription>
        </DialogHeader>

        <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
          {/* Recipe Image */}
          <div className='lg:col-span-1'>
            <div className='aspect-square bg-muted rounded-lg overflow-hidden mb-4'>
              <img
                src={
                  recipe.Images ||
                  `/placeholder.svg?height=400&width=400&query=${encodeURIComponent(
                    recipe.Name + ' food recipe'
                  )}`
                }
                alt={recipe.Name}
                className='w-full h-full object-cover'
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src = `/placeholder.svg?height=400&width=400&query=${encodeURIComponent(
                    recipe.Name + ' food recipe'
                  )}`;
                }}
              />
            </div>

            {/* Quick Info */}
            <div className='space-y-3'>
              <div className='flex items-center gap-2'>
                <Clock className='h-4 w-4 text-muted-foreground' />
                <span className='text-sm'>
                  {recipe.PrepTime &&
                    `Prep: ${formatISODuration(recipe.PrepTime)}`}
                  {recipe.PrepTime && recipe.CookTime && ' • '}
                  {recipe.CookTime &&
                    `Cook: ${formatISODuration(recipe.CookTime)}`}
                </span>
              </div>

              {recipe.RecipeServings && (
                <div className='flex items-center gap-2'>
                  <Users className='h-4 w-4 text-muted-foreground' />
                  <span className='text-sm'>
                    Serves {recipe.RecipeServings}
                  </span>
                </div>
              )}

              {recipe.youtube_link && (
                <Button
                  variant='outline'
                  size='sm'
                  className='w-full bg-transparent'
                  asChild
                >
                  <a
                    href={recipe.youtube_link}
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    <ExternalLink className='h-4 w-4 mr-2' />
                    Watch Cooking Video
                  </a>
                </Button>
              )}

              {showMarkComplete && onMarkComplete && (
                <Button
                  onClick={onMarkComplete}
                  className='w-full'
                >
                  <CheckCircle2 className='h-4 w-4 mr-2' />
                  Mark as Have This Food Now
                </Button>
              )}
            </div>
          </div>

          {/* Recipe Details */}
          <div className='lg:col-span-2 space-y-6'>
            {/* Nutrition Facts */}
            <div>
              <h3 className='text-lg font-semibold mb-3'>Nutrition Facts</h3>
              <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                <div className='bg-primary/10 rounded-lg p-3 text-center'>
                  <div className='text-2xl font-bold text-primary'>
                    {Math.round(recipe.Calories || 0)}
                  </div>
                  <div className='text-xs text-muted-foreground'>Calories</div>
                </div>
                <div className='bg-secondary/10 rounded-lg p-3 text-center'>
                  <div className='text-2xl font-bold '>
                    {Math.round(recipe.ProteinContent || 0)}g
                  </div>
                  <div className='text-xs text-muted-foreground'>Protein</div>
                </div>
                <div className='bg-accent/10 rounded-lg p-3 text-center'>
                  <div className='text-2xl font-bold text-yellow-600'>
                    {Math.round(recipe.CarbohydrateContent || 0)}g
                  </div>
                  <div className='text-xs text-muted-foreground'>Carbs</div>
                </div>
                <div className='bg-chart-3/10 rounded-lg p-3 text-center'>
                  <div className='text-2xl font-bold text-chart-3'>
                    {Math.round(recipe.FatContent || 0)}g
                  </div>
                  <div className='text-xs text-muted-foreground'>Fat</div>
                </div>
              </div>

              <div className='grid grid-cols-2 md:grid-cols-4 gap-4 mt-4'>
                <div className='bg-chart-4/10 rounded-lg p-3 text-center'>
                  <div className='text-lg font-bold text-chart-4'>
                    {Math.round(recipe.FiberContent || 0)}g
                  </div>
                  <div className='text-xs text-muted-foreground'>Fiber</div>
                </div>
                <div className='bg-chart-5/10 rounded-lg p-3 text-center'>
                  <div className='text-lg font-bold text-chart-5'>
                    {Math.round(recipe.SugarContent || 0)}g
                  </div>
                  <div className='text-xs text-muted-foreground'>Sugar</div>
                </div>
                <div className='bg-muted rounded-lg p-3 text-center'>
                  <div className='text-lg font-bold'>
                    {Math.round(recipe.SodiumContent || 0)}mg
                  </div>
                  <div className='text-xs text-muted-foreground'>Sodium</div>
                </div>
                <div className='bg-muted rounded-lg p-3 text-center'>
                  <div className='text-lg font-bold'>
                    {Math.round(recipe.SaturatedFatContent || 0)}g
                  </div>
                  <div className='text-xs text-muted-foreground'>Sat Fat</div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Ingredients */}
            {ingredients.length > 0 && (
              <div>
                <h3 className='text-lg font-semibold mb-3 flex items-center gap-2'>
                  <ChefHat className='h-5 w-5' />
                  Ingredients ({ingredients.length})
                </h3>
                <div className='grid gap-2'>
                  {ingredients.map((ingredient: string, index: number) => (
                    <div
                      key={index}
                      className='flex items-center gap-2 p-2 bg-muted/30 rounded'
                    >
                      <div className='w-2 h-2 bg-primary rounded-full flex-shrink-0' />
                      <span className='text-sm'>{ingredient}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            {/* Instructions */}
            {instructions.length > 0 && (
              <div>
                <h3 className='text-lg font-semibold mb-3'>
                  Cooking Instructions
                </h3>
                <div className='space-y-3'>
                  {instructions.map((instruction: string, index: number) => (
                    <div
                      key={index}
                      className='flex gap-3 p-3 bg-muted/30 rounded-lg'
                    >
                      <Badge
                        variant='outline'
                        className='flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center'
                      >
                        {index + 1}
                      </Badge>
                      <p className='text-sm leading-relaxed'>{instruction}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
