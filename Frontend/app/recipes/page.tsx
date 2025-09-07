'use client';

import { useState, useCallback } from 'react';
import { Search, Clock, ChefHat, Play } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  searchRecipes,
  getRecipeDetails,
  type Recipe,
  type RecipeSearchResult,
  formatISODuration,
} from '@/lib/recipe-api';

export default function RecipesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<RecipeSearchResult | null>(
    null
  );
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const handleSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults(null);
      setSuggestions([]);
      return;
    }

    setLoading(true);
    try {
      const results = await searchRecipes(query, 20);
      setSearchResults(results);
      setSuggestions(results.suggestions);
    } catch (error) {
      console.error('Failed to search recipes:', error);
      setSearchResults(null);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleGetDetails = useCallback(async (recipeName: string) => {
    setDetailsLoading(true);
    try {
      const recipe = await getRecipeDetails(recipeName);
      setSelectedRecipe(recipe);
    } catch (error) {
      console.error('Failed to get recipe details:', error);
    } finally {
      setDetailsLoading(false);
    }
  }, []);

  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    handleGetDetails(suggestion);
  };

  const handleRecipeClick = (recipe: Recipe) => {
    handleGetDetails(recipe.Name);
  };

  const formatTime = (time: string) => {
    if (!time || time === 'nan' || time === '') return 'N/A';
    return formatISODuration(time);
  };

  const formatNutrition = (value: number) => {
    return Math.round(value * 10) / 10;
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 p-4'>
      <div className='max-w-7xl mx-auto space-y-6'>
        {/* Header */}
        <div className='text-center space-y-4'>
          <h1 className='text-4xl font-bold text-gray-900'>Recipe Explorer</h1>
          <p className='text-lg text-gray-600 max-w-2xl mx-auto'>
            Discover thousands of healthy recipes with detailed nutritional
            information and cooking instructions
          </p>
        </div>

        {/* Search Section */}
        <Card className='shadow-lg'>
          <CardContent className='p-6'>
            <div className='flex space-x-2'>
              <div className='relative flex-1'>
                <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5' />
                <Input
                  placeholder="Search for recipes... (e.g., 'chicken curry', 'chocolate cake')"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className='pl-10 h-12 text-lg'
                />
              </div>
              <Button
                onClick={() => handleSearch(searchQuery)}
                className='h-12 px-6'
              >
                Search
              </Button>
            </div>

            {/* Suggestions */}
            {suggestions.length > 0 && searchQuery && (
              <div className='mt-4'>
                <p className='text-sm font-medium text-gray-700 mb-2'>
                  Suggestions:
                </p>
                <div className='flex flex-wrap gap-2'>
                  {suggestions.slice(0, 8).map((suggestion, index) => (
                    <Button
                      key={index}
                      variant='outline'
                      size='sm'
                      onClick={() => handleSuggestionClick(suggestion)}
                      className='text-sm'
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
          {/* Search Results */}
          <div className='space-y-4'>
            <h2 className='text-2xl font-semibold text-gray-900'>
              {searchResults
                ? `Search Results (${searchResults.total_found} found)`
                : 'Search Results'}
            </h2>

            {loading && (
              <div className='text-center py-8'>
                <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto'></div>
                <p className='mt-2 text-gray-600'>Searching recipes...</p>
              </div>
            )}

            {searchResults && searchResults.recipes.length > 0 && (
              <div className='space-y-3 max-h-[600px] overflow-y-auto'>
                {searchResults.recipes.map((recipe, index) => (
                  <Card
                    key={index}
                    className='cursor-pointer hover:shadow-md transition-shadow'
                    onClick={() => handleRecipeClick(recipe)}
                  >
                    <CardContent className='p-4'>
                      <div className='flex items-start space-x-4'>
                        {recipe.Images && (
                          <img
                            src={recipe.Images || '/placeholder.svg'}
                            alt={recipe.Name}
                            className='w-16 h-16 rounded-lg object-cover flex-shrink-0'
                            onError={(e) => {
                              e.currentTarget.src = `/placeholder.svg?height=64&width=64&query=${encodeURIComponent(
                                recipe.Name + ' recipe'
                              )}`;
                            }}
                          />
                        )}
                        <div className='flex-1 min-w-0'>
                          <h3 className='font-semibold text-gray-900 truncate'>
                            {recipe.Name}
                          </h3>
                          <div className='flex items-center space-x-4 mt-1 text-sm text-gray-600'>
                            <div className='flex items-center'>
                              <Clock className='h-4 w-4 mr-1' />
                              {formatTime(recipe.TotalTime)}
                            </div>
                            <div className='flex items-center'>
                              <ChefHat className='h-4 w-4 mr-1' />
                              {formatNutrition(recipe.Calories)} cal
                            </div>
                          </div>
                          <div className='flex space-x-2 mt-2'>
                            <Badge
                              variant='secondary'
                              className='text-xs'
                            >
                              {formatNutrition(recipe.ProteinContent)}g protein
                            </Badge>
                            <Badge
                              variant='secondary'
                              className='text-xs'
                            >
                              {formatNutrition(recipe.CarbohydrateContent)}g
                              carbs
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {searchResults &&
              searchResults.recipes.length === 0 &&
              searchQuery && (
                <div className='text-center py-8'>
                  <ChefHat className='h-12 w-12 text-gray-400 mx-auto mb-4' />
                  <p className='text-gray-600'>
                    No recipes found for "{searchQuery}"
                  </p>
                  <p className='text-sm text-gray-500 mt-1'>
                    Try searching for different ingredients or dish names
                  </p>
                </div>
              )}
          </div>

          {/* Recipe Details */}
          <div className='space-y-4'>
            <h2 className='text-2xl font-semibold text-gray-900'>
              Recipe Details
            </h2>

            {detailsLoading && (
              <Card>
                <CardContent className='p-8 text-center'>
                  <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto'></div>
                  <p className='mt-2 text-gray-600'>
                    Loading recipe details...
                  </p>
                </CardContent>
              </Card>
            )}

            {selectedRecipe && !detailsLoading && (
              <Card className='shadow-lg'>
                <CardHeader>
                  <div className='flex items-start space-x-4'>
                    {selectedRecipe.Images && (
                      <img
                        src={selectedRecipe.Images || '/placeholder.svg'}
                        alt={selectedRecipe.Name}
                        className='w-24 h-24 rounded-lg object-cover flex-shrink-0'
                        onError={(e) => {
                          e.currentTarget.src = `/placeholder.svg?height=96&width=96&query=${encodeURIComponent(
                            selectedRecipe.Name + ' recipe'
                          )}`;
                        }}
                      />
                    )}
                    <div className='flex-1'>
                      <CardTitle className='text-xl text-gray-900'>
                        {selectedRecipe.Name}
                      </CardTitle>
                      <div className='flex items-center space-x-4 mt-2 text-sm text-gray-600'>
                        <div className='flex items-center'>
                          <Clock className='h-4 w-4 mr-1' />
                          Prep: {formatTime(selectedRecipe.PrepTime)}
                        </div>
                        <div className='flex items-center'>
                          <Clock className='h-4 w-4 mr-1' />
                          Cook: {formatTime(selectedRecipe.CookTime)}
                        </div>
                        <div className='flex items-center'>
                          <Clock className='h-4 w-4 mr-1' />
                          Total: {formatTime(selectedRecipe.TotalTime)}
                        </div>
                      </div>
                      {selectedRecipe.YouTubeSearchLink && (
                        <Button
                          variant='outline'
                          size='sm'
                          className='mt-2 bg-transparent'
                          onClick={() =>
                            window.open(
                              selectedRecipe.YouTubeSearchLink,
                              '_blank'
                            )
                          }
                        >
                          <Play className='h-4 w-4 mr-2' />
                          Watch on YouTube
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className='space-y-6'>
                  {/* Nutrition Information */}
                  <div>
                    <h3 className='font-semibold text-gray-900 mb-3'>
                      Nutrition Information
                    </h3>
                    <div className='grid grid-cols-2 gap-4'>
                      <div className='space-y-2'>
                        <div className='flex justify-between'>
                          <span className='text-gray-600'>Calories</span>
                          <span className='font-medium'>
                            {formatNutrition(selectedRecipe.Calories)}
                          </span>
                        </div>
                        <div className='flex justify-between'>
                          <span className='text-gray-600'>Protein</span>
                          <span className='font-medium'>
                            {formatNutrition(selectedRecipe.ProteinContent)}g
                          </span>
                        </div>
                        <div className='flex justify-between'>
                          <span className='text-gray-600'>Carbohydrates</span>
                          <span className='font-medium'>
                            {formatNutrition(
                              selectedRecipe.CarbohydrateContent
                            )}
                            g
                          </span>
                        </div>
                        <div className='flex justify-between'>
                          <span className='text-gray-600'>Fat</span>
                          <span className='font-medium'>
                            {formatNutrition(selectedRecipe.FatContent)}g
                          </span>
                        </div>
                      </div>
                      <div className='space-y-2'>
                        <div className='flex justify-between'>
                          <span className='text-gray-600'>Fiber</span>
                          <span className='font-medium'>
                            {formatNutrition(selectedRecipe.FiberContent)}g
                          </span>
                        </div>
                        <div className='flex justify-between'>
                          <span className='text-gray-600'>Sugar</span>
                          <span className='font-medium'>
                            {formatNutrition(selectedRecipe.SugarContent)}g
                          </span>
                        </div>
                        <div className='flex justify-between'>
                          <span className='text-gray-600'>Sodium</span>
                          <span className='font-medium'>
                            {formatNutrition(selectedRecipe.SodiumContent)}mg
                          </span>
                        </div>
                        <div className='flex justify-between'>
                          <span className='text-gray-600'>Cholesterol</span>
                          <span className='font-medium'>
                            {formatNutrition(selectedRecipe.CholesterolContent)}
                            mg
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Ingredients */}
                  {selectedRecipe.RecipeIngredientParts &&
                    selectedRecipe.RecipeIngredientParts.length > 0 && (
                      <div>
                        <h3 className='font-semibold text-gray-900 mb-3'>
                          Ingredients
                        </h3>
                        <ul className='space-y-2'>
                          {selectedRecipe.RecipeIngredientParts.map(
                            (ingredient, index) => (
                              <li
                                key={index}
                                className='flex items-start'
                              >
                                <span className='w-2 h-2 bg-emerald-500 rounded-full mt-2 mr-3 flex-shrink-0'></span>
                                <span className='text-gray-700'>
                                  {ingredient}
                                </span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    )}

                  <Separator />

                  {/* Instructions */}
                  {selectedRecipe.RecipeInstructions &&
                    selectedRecipe.RecipeInstructions.length > 0 && (
                      <div>
                        <h3 className='font-semibold text-gray-900 mb-3'>
                          Instructions
                        </h3>
                        <ol className='space-y-3'>
                          {selectedRecipe.RecipeInstructions.map(
                            (instruction, index) => (
                              <li
                                key={index}
                                className='flex items-start'
                              >
                                <span className='bg-emerald-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-medium mr-3 flex-shrink-0 mt-0.5'>
                                  {index + 1}
                                </span>
                                <span className='text-gray-700'>
                                  {instruction}
                                </span>
                              </li>
                            )
                          )}
                        </ol>
                      </div>
                    )}
                </CardContent>
              </Card>
            )}

            {!selectedRecipe && !detailsLoading && (
              <Card>
                <CardContent className='p-8 text-center'>
                  <ChefHat className='h-12 w-12 text-gray-400 mx-auto mb-4' />
                  <p className='text-gray-600'>
                    Select a recipe to view detailed information
                  </p>
                  <p className='text-sm text-gray-500 mt-1'>
                    Search and click on any recipe to see ingredients,
                    instructions, and nutrition facts
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
