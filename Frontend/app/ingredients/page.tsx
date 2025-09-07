'use client';

import { useState, useEffect } from 'react';
import { Search, Plus, X, ChefHat, Clock, Users, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useDebounce } from '@/hooks/use-debounce';
import {
  searchRecipesByIngredients,
  getIngredientSuggestions,
  getRecipeDetails,
  type Recipe,
  type IngredientSearchResult,
  formatISODuration,
} from '@/lib/recipe-api';

export default function IngredientsPage() {
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [ingredientQuery, setIngredientQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [searchResults, setSearchResults] =
    useState<IngredientSearchResult | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [showRecipeDialog, setShowRecipeDialog] = useState(false);

  const debouncedQuery = useDebounce(ingredientQuery, 300);

  // Get ingredient suggestions
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (debouncedQuery.trim().length < 2) {
        setSuggestions([]);
        return;
      }

      setIsLoadingSuggestions(true);
      try {
        const result = await getIngredientSuggestions(debouncedQuery);
        setSuggestions(result.suggestions);
      } catch (error) {
        console.error('Failed to fetch suggestions:', error);
        setSuggestions([]);
      } finally {
        setIsLoadingSuggestions(false);
      }
    };

    fetchSuggestions();
  }, [debouncedQuery]);

  const addIngredient = (ingredient: string) => {
    const normalizedIngredient = ingredient.toLowerCase().trim();
    if (!selectedIngredients.includes(normalizedIngredient)) {
      setSelectedIngredients([...selectedIngredients, normalizedIngredient]);
    }
    setIngredientQuery('');
    setSuggestions([]);
  };

  const removeIngredient = (ingredient: string) => {
    setSelectedIngredients(
      selectedIngredients.filter((ing) => ing !== ingredient)
    );
  };

  const searchRecipes = async () => {
    if (selectedIngredients.length === 0) return;

    setIsLoading(true);
    try {
      const result = await searchRecipesByIngredients(selectedIngredients);
      setSearchResults(result);
    } catch (error) {
      console.error('Failed to search recipes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const openRecipeDetails = async (recipeName: string) => {
    try {
      const recipe = await getRecipeDetails(recipeName);
      setSelectedRecipe(recipe);
      setShowRecipeDialog(true);
    } catch (error) {
      console.error('Failed to fetch recipe details:', error);
    }
  };

  const getMatchColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-100 text-green-800';
    if (percentage >= 60) return 'bg-blue-100 text-blue-800';
    if (percentage >= 40) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 p-4'>
      <div className='max-w-6xl mx-auto space-y-6'>
        {/* Header */}
        <div className='text-center space-y-2'>
          <h1 className='text-3xl font-bold text-gray-900'>
            Find Recipes by Ingredients
          </h1>
          <p className='text-gray-600'>
            Select ingredients you have and discover delicious recipes you can
            make
          </p>
        </div>

        {/* Ingredient Selection */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Search className='h-5 w-5' />
              Select Your Ingredients
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            {/* Search Input */}
            <div className='relative'>
              <Input
                placeholder='Type an ingredient (e.g., chicken, tomato, rice)...'
                value={ingredientQuery}
                onChange={(e) => setIngredientQuery(e.target.value)}
                className='pr-10'
              />
              <Search className='absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400' />
            </div>

            {/* Suggestions */}
            {suggestions.length > 0 && (
              <div className='space-y-2'>
                <p className='text-sm text-gray-600'>Suggestions:</p>
                <div className='flex flex-wrap gap-2'>
                  {suggestions.slice(0, 50).map((suggestion) => (
                    <Button
                      key={suggestion}
                      variant='outline'
                      size='sm'
                      onClick={() => addIngredient(suggestion)}
                      className='text-xs'
                    >
                      <Plus className='h-3 w-3 mr-1' />
                      {suggestion}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Selected Ingredients */}
            {selectedIngredients.length > 0 && (
              <div className='space-y-2'>
                <p className='text-sm text-gray-600'>
                  Selected Ingredients ({selectedIngredients.length}):
                </p>
                <div className='flex flex-wrap gap-2'>
                  {selectedIngredients.map((ingredient) => (
                    <Badge
                      key={ingredient}
                      variant='secondary'
                      className='px-3 py-1'
                    >
                      {ingredient}
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => removeIngredient(ingredient)}
                        className='ml-2 h-4 w-4 p-0 hover:bg-transparent'
                      >
                        <X className='h-3 w-3' />
                      </Button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Search Button */}
            <Button
              onClick={searchRecipes}
              disabled={selectedIngredients.length === 0 || isLoading}
              className='w-full bg-emerald-600 hover:bg-emerald-700'
            >
              {isLoading
                ? 'Searching...'
                : `Find Recipes (${selectedIngredients.length} ingredients)`}
            </Button>
          </CardContent>
        </Card>

        {/* Search Results */}
        {searchResults && (
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <ChefHat className='h-5 w-5' />
                Recipe Results ({searchResults.total_found} found)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {searchResults.recipes.length === 0 ? (
                <p className='text-center text-gray-500 py-8'>
                  No recipes found with the selected ingredients. Try different
                  combinations!
                </p>
              ) : (
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                  {searchResults.recipes.map((recipe) => (
                    <Card
                      key={recipe.Name}
                      className='cursor-pointer hover:shadow-lg transition-shadow'
                    >
                      <CardContent
                        className='p-4'
                        onClick={() => openRecipeDetails(recipe.Name)}
                      >
                        {/* Recipe Image */}
                        {recipe.Images && (
                          <img
                            src={recipe.Images || '/placeholder.svg'}
                            alt={recipe.Name}
                            className='w-full h-32 object-cover rounded-lg mb-3'
                            onError={(e) => {
                              e.currentTarget.src = `/placeholder.svg?height=128&width=200&query=${encodeURIComponent(
                                recipe.Name + ' recipe'
                              )}`;
                            }}
                          />
                        )}

                        {/* Recipe Info */}
                        <div className='space-y-2'>
                          <h3 className='font-semibold text-lg line-clamp-2'>
                            {recipe.Name}
                          </h3>

                          {/* Time and Nutrition */}
                          <div className='flex items-center gap-4 text-sm text-gray-600'>
                            {recipe.TotalTime && (
                              <div className='flex items-center gap-1'>
                                <Clock className='h-3 w-3' />
                                {formatISODuration(recipe.TotalTime)}
                              </div>
                            )}
                            <div className='flex items-center gap-1'>
                              <Users className='h-3 w-3' />
                              {Math.round(recipe.Calories)} cal
                            </div>
                          </div>

                          {/* Nutrition Summary */}
                          <div className='grid grid-cols-3 gap-2 text-xs'>
                            <div className='text-center p-1 bg-gray-50 rounded'>
                              <div className='font-medium'>
                                {Math.round(recipe.ProteinContent)}g
                              </div>
                              <div className='text-gray-500'>Protein</div>
                            </div>
                            <div className='text-center p-1 bg-gray-50 rounded'>
                              <div className='font-medium'>
                                {Math.round(recipe.CarbohydrateContent)}g
                              </div>
                              <div className='text-gray-500'>Carbs</div>
                            </div>
                            <div className='text-center p-1 bg-gray-50 rounded'>
                              <div className='font-medium'>
                                {Math.round(recipe.FatContent)}g
                              </div>
                              <div className='text-gray-500'>Fat</div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Recipe Details Dialog */}
        <Dialog
          open={showRecipeDialog}
          onOpenChange={setShowRecipeDialog}
        >
          <DialogContent className='max-w-4xl max-h-[90vh] overflow-y-auto'>
            {selectedRecipe && (
              <>
                <DialogHeader>
                  <DialogTitle className='text-2xl'>
                    {selectedRecipe.Name}
                  </DialogTitle>
                </DialogHeader>

                <div className='space-y-6'>
                  {/* Recipe Image */}
                  {selectedRecipe.Images && (
                    <img
                      src={selectedRecipe.Images || '/placeholder.svg'}
                      alt={selectedRecipe.Name}
                      className='w-full h-96 object-cover rounded-lg'
                      onError={(e) => {
                        e.currentTarget.src = `/placeholder.svg?height=256&width=400&query=${encodeURIComponent(
                          selectedRecipe.Name + ' recipe'
                        )}`;
                      }}
                    />
                  )}

                  {/* Time and YouTube Link */}
                  <div className='flex items-center gap-4'>
                    {selectedRecipe.PrepTime && (
                      <Badge variant='outline'>
                        Prep: {formatISODuration(selectedRecipe.PrepTime)}
                      </Badge>
                    )}
                    {selectedRecipe.CookTime && (
                      <Badge variant='outline'>
                        Cook: {formatISODuration(selectedRecipe.CookTime)}
                      </Badge>
                    )}
                    {selectedRecipe.TotalTime && (
                      <Badge variant='outline'>
                        Total: {formatISODuration(selectedRecipe.TotalTime)}
                      </Badge>
                    )}
                    {selectedRecipe.YouTubeSearchLink && (
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() =>
                          window.open(
                            selectedRecipe.YouTubeSearchLink,
                            '_blank'
                          )
                        }
                      >
                        Watch on YouTube
                      </Button>
                    )}
                  </div>

                  {/* Nutrition Info */}
                  <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
                    <div className='text-center p-3 bg-emerald-50 rounded-lg'>
                      <div className='text-2xl font-bold text-emerald-600'>
                        {Math.round(selectedRecipe.Calories)}
                      </div>
                      <div className='text-sm text-gray-600'>Calories</div>
                    </div>
                    <div className='text-center p-3 bg-blue-50 rounded-lg'>
                      <div className='text-2xl font-bold text-blue-600'>
                        {Math.round(selectedRecipe.ProteinContent)}g
                      </div>
                      <div className='text-sm text-gray-600'>Protein</div>
                    </div>
                    <div className='text-center p-3 bg-yellow-50 rounded-lg'>
                      <div className='text-2xl font-bold text-yellow-600'>
                        {Math.round(selectedRecipe.CarbohydrateContent)}g
                      </div>
                      <div className='text-sm text-gray-600'>Carbs</div>
                    </div>
                    <div className='text-center p-3 bg-red-50 rounded-lg'>
                      <div className='text-2xl font-bold text-red-600'>
                        {Math.round(selectedRecipe.FatContent)}g
                      </div>
                      <div className='text-sm text-gray-600'>Fat</div>
                    </div>
                  </div>

                  {/* Ingredients */}
                  <div>
                    <h3 className='text-lg font-semibold mb-3'>Ingredients</h3>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-2'>
                      {selectedRecipe.RecipeIngredientParts.map(
                        (ingredient, index) => (
                          <div
                            key={index}
                            className='flex items-center gap-2 p-2 bg-gray-50 rounded'
                          >
                            <div className='w-2 h-2 bg-emerald-500 rounded-full'></div>
                            <span className='text-sm'>{ingredient}</span>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  {/* Instructions */}
                  <div>
                    <h3 className='text-lg font-semibold mb-3'>Instructions</h3>
                    <div className='space-y-3'>
                      {selectedRecipe.RecipeInstructions.map(
                        (instruction, index) => (
                          <div
                            key={index}
                            className='flex gap-3'
                          >
                            <div className='flex-shrink-0 w-6 h-6 bg-emerald-500 text-white rounded-full flex items-center justify-center text-sm font-medium'>
                              {index + 1}
                            </div>
                            <p className='text-sm leading-relaxed'>
                              {instruction}
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
