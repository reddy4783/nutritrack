'use client';

import type React from 'react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { TrendingUp, Target, Activity } from 'lucide-react';

interface NutritionData {
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  calories: number;
}

interface NutritionChartsProps {
  todayData: NutritionData;
  targetData: NutritionData;
  weeklyData?: Array<{
    day: string;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    calories: number;
  }>;
}

export function NutritionCharts({
  todayData,
  targetData,
  weeklyData,
}: NutritionChartsProps) {
  // Prepare pie chart data for macronutrients
  const macroData = [
    {
      name: 'Protein',
      value: Math.max(0, todayData.protein || 0),
      color: '#10b981',
      target: Math.max(0, targetData.protein || 0),
    },
    {
      name: 'Carbs',
      value: Math.max(0, todayData.carbs || 0),
      color: '#3b82f6',
      target: Math.max(0, targetData.carbs || 0),
    },
    {
      name: 'Fat',
      value: Math.max(0, todayData.fat || 0),
      color: '#f59e0b',
      target: Math.max(0, targetData.fat || 0),
    },
    {
      name: 'Fiber',
      value: Math.max(0, todayData.fiber || 0),
      color: '#8b5cf6',
      target: Math.max(0, targetData.fiber || 0),
    },
  ];

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'];

  const validWeeklyData =
    weeklyData?.filter((day) => day && typeof day === 'object') || [];
  console.log(validWeeklyData);
  return (
    <div className='space-y-6'>
      {/* Today's Nutrition Overview */}
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        {/* Macronutrient Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Activity className='h-5 w-5' />
              Today's Macronutrients
            </CardTitle>
            <CardDescription>Current intake vs daily targets</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='h-64 mb-4'>
              <ResponsiveContainer
                width='100%'
                height='100%'
              >
                <PieChart>
                  <Pie
                    data={macroData}
                    cx='50%'
                    cy='50%'
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey='value'
                  >
                    {macroData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      `${Math.round(value)}g`,
                      name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Macro Progress Bars */}
            <div className='space-y-3'>
              {macroData.map((macro, index) => (
                <div
                  key={macro.name}
                  className='space-y-1'
                >
                  <div className='flex justify-between text-sm'>
                    <span className='flex items-center gap-2'>
                      <div
                        className='w-3 h-3 rounded-full'
                        style={{ backgroundColor: macro.color }}
                      />
                      {macro.name}
                    </span>
                    <span className='font-medium'>
                      {Math.round(macro.value)}g / {Math.round(macro.target)}g
                    </span>
                  </div>
                  <Progress
                    value={(macro.value / macro.target) * 100}
                    className='h-2'
                    style={
                      {
                        '--progress-background': macro.color,
                      } as React.CSSProperties
                    }
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Calorie Progress */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Target className='h-5 w-5' />
              Calorie Progress
            </CardTitle>
            <CardDescription>Daily calorie intake tracking</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='text-center mb-6'>
              <div className='text-4xl font-bold text-primary mb-2'>
                {Math.round(todayData.calories)}
              </div>
              <div className='text-muted-foreground'>
                of {Math.round(targetData.calories)} calories
              </div>
              <Badge
                variant={
                  todayData.calories >= targetData.calories
                    ? 'default'
                    : 'secondary'
                }
                className='mt-2'
              >
                {Math.round((todayData.calories / targetData.calories) * 100)}%
                Complete
              </Badge>
            </div>

            <Progress
              value={(todayData.calories / targetData.calories) * 100}
              className='h-4 mb-4'
            />

            <div className='grid grid-cols-2 gap-4 text-sm'>
              <div className='text-center p-3 bg-primary/10 rounded-lg'>
                <div className='font-semibold text-primary'>
                  {Math.round(targetData.calories - todayData.calories)}
                </div>
                <div className='text-muted-foreground'>Remaining</div>
              </div>
              <div className='text-center p-3 bg-secondary/10 rounded-lg'>
                <div className='font-semibold '>
                  {Math.round((todayData.calories / targetData.calories) * 100)}
                  %
                </div>
                <div className='text-muted-foreground'>Progress</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Progress Chart */}
      {validWeeklyData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <TrendingUp className='h-5 w-5' />
              7-Day Nutrition Trends
            </CardTitle>
            <CardDescription>
              Your nutrition intake over the past week
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='h-80'>
              <ResponsiveContainer
                width='100%'
                height='100%'
              >
                <BarChart
                  data={validWeeklyData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray='3 3' />
                  <XAxis dataKey='day' />
                  <YAxis />
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      `${Math.round(value)}${
                        name.includes('Calories') ? ' cal' : 'g'
                      }`,
                      name,
                    ]}
                  />
                  <Legend />
                  <Bar
                    dataKey='protein'
                    fill='#10b981'
                    name='Protein (g)'
                  />
                  <Bar
                    dataKey='carbs'
                    fill='#3b82f6'
                    name='Carbs (g)'
                  />
                  <Bar
                    dataKey='fat'
                    fill='#f59e0b'
                    name='Fat (g)'
                  />
                  <Bar
                    dataKey='fiber'
                    fill='#8b5cf6'
                    name='Fiber (g)'
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
