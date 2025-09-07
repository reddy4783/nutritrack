'use client';

import { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  TrendingUp,
  Target,
  Calendar,
  Activity,
  BarChart3,
  PiIcon as PieIcon,
  Award,
  Users,
  Zap,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Cell,
  Pie,
} from 'recharts';

interface AnalyticsData {
  uid: string;
  user_profile: {
    bmi: number;
    bmi_category: string;
    daily_calorie_target: number;
    weight: number;
    height: number;
    age: number;
    gender: string;
  };
  summary_stats: {
    total_days_tracked: number;
    completed_days: number;
    avg_daily_calories: number;
    avg_completion_rate: number;
    current_streak: number;
    best_streak: number;
    total_plans_used: number;
    active_plans: number;
  };
  nutrition_averages: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  nutrition_distribution: {
    protein: number;
    carbs: number;
    fat: number;
  };
  daily_data: any[];
  weekly_trends: any[];
  goal_progress: {
    calorie_adherence: number;
    completion_trend: number;
    consistency_score: number;
  };
}

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!user?.uid) return;

      try {
        const API_BASE_URL =
          process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const token = await user.getIdToken();
        const response = await fetch(
          `${API_BASE_URL}/api/analytics/${user.uid}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch analytics data');
        }

        const data = await response.json();
        setAnalyticsData(data);
      } catch (err) {
        console.error('Error fetching analytics:', err);
        setError('Failed to load analytics data');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [user]);

  if (loading) {
    return (
      <div className='min-h-screen bg-background flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4'></div>
          <p className='text-muted-foreground'>Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error || !analyticsData) {
    return (
      <div className='min-h-screen bg-background flex items-center justify-center'>
        <div className='text-center'>
          <p className='text-destructive mb-4'>
            {error || 'No data available'}
          </p>
        </div>
      </div>
    );
  }

  // Prepare chart data
  const pieChartData = [
    {
      name: 'Protein',
      value: analyticsData.nutrition_distribution.protein,
      color: '#10b981',
    },
    {
      name: 'Carbs',
      value: analyticsData.nutrition_distribution.carbs,
      color: '#3b82f6',
    },
    {
      name: 'Fat',
      value: analyticsData.nutrition_distribution.fat,
      color: '#f59e0b',
    },
  ];

  const dailyChartData = analyticsData.daily_data.map((day) => ({
    date: new Date(day.date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }),
    calories: day.calories_consumed || 0,
    completion: day.completion_percentage || 0,
    target: analyticsData.user_profile.daily_calorie_target,
  }));

  const weeklyChartData = analyticsData.weekly_trends.map((week) => ({
    week: new Date(week.week_start).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }),
    calories: Math.round(week.avg_calories),
    protein: Math.round(week.avg_protein),
    carbs: Math.round(week.avg_carbs),
    fat: Math.round(week.avg_fat),
    completion: Math.round(week.avg_completion),
  }));

  return (
    <div className='min-h-screen bg-background'>
      {/* Header */}
      <header className='border-b bg-card'>
        <div className='container mx-auto px-6 py-4'>
          <div className='flex items-center justify-between'>
            <div>
              <h1 className='text-2xl font-bold text-foreground'>
                Nutrition Analytics
              </h1>
              <p className='text-muted-foreground'>
                Comprehensive insights into your nutrition journey
              </p>
            </div>
            <div className='flex items-center gap-4'>
              <Badge
                variant='secondary'
                className='flex items-center gap-2'
              >
                <BarChart3 className='h-4 w-4' />
                {analyticsData.summary_stats.total_days_tracked} days tracked
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <main className='container mx-auto px-6 py-8'>
        {/* Key Metrics Cards */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
          <Card className='border-transparent bg-gradient-to-r from-emerald-50 to-green-50 shadow-md hover:shadow-xl transition-shadow rounded-2xl'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium text-emerald-700'>
                Current Streak
              </CardTitle>
              <Award className='h-4 w-4 text-emerald-600' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-emerald-600'>
                {analyticsData.summary_stats.current_streak}
              </div>
              <p className='text-xs text-emerald-700'>
                Best: {analyticsData.summary_stats.best_streak} days
              </p>
            </CardContent>
          </Card>

          <Card className='border-transparent bg-gradient-to-r from-blue-50 to-indigo-50 shadow-md hover:shadow-xl transition-shadow rounded-2xl'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium text-blue-700'>
                Avg Completion
              </CardTitle>
              <Target className='h-4 w-4 text-blue-600' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-blue-600'>
                {analyticsData.summary_stats.avg_completion_rate}%
              </div>
              <p className='text-xs text-blue-700'>
                {analyticsData.summary_stats.completed_days} completed days
              </p>
            </CardContent>
          </Card>

          <Card className='border-transparent bg-gradient-to-r from-orange-50 to-red-50 shadow-md hover:shadow-xl transition-shadow rounded-2xl'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium text-orange-700'>
                Avg Calories
              </CardTitle>
              <Zap className='h-4 w-4 text-orange-600' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-orange-600'>
                {analyticsData.nutrition_averages.calories}
              </div>
              <p className='text-xs text-orange-700'>
                Target: {analyticsData.user_profile.daily_calorie_target}
              </p>
            </CardContent>
          </Card>

          <Card className='border-transparent bg-gradient-to-r from-purple-50 to-pink-50 shadow-md hover:shadow-xl transition-shadow rounded-2xl'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium text-purple-700'>
                Consistency Score
              </CardTitle>
              <Activity className='h-4 w-4 text-purple-600' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-purple-600'>
                {analyticsData.goal_progress.consistency_score}%
              </div>
              <p className='text-xs text-purple-700'>
                {analyticsData.summary_stats.total_plans_used} plans used
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Progress Overview */}
        <Card className='mb-8'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <TrendingUp className='h-5 w-5' />
              Goal Progress Overview
            </CardTitle>
            <CardDescription>
              Track your progress towards nutrition and completion goals
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='space-y-6'>
              <div>
                <div className='flex justify-between text-sm mb-2'>
                  <span>Calorie Adherence</span>
                  <span>{analyticsData.goal_progress.calorie_adherence}%</span>
                </div>
                <Progress
                  value={Math.min(
                    analyticsData.goal_progress.calorie_adherence,
                    100
                  )}
                  className='h-3'
                />
              </div>
              <div>
                <div className='flex justify-between text-sm mb-2'>
                  <span>Meal Completion Rate</span>
                  <span>{analyticsData.goal_progress.completion_trend}%</span>
                </div>
                <Progress
                  value={analyticsData.goal_progress.completion_trend}
                  className='h-3'
                />
              </div>
              <div>
                <div className='flex justify-between text-sm mb-2'>
                  <span>Consistency Score</span>
                  <span>{analyticsData.goal_progress.consistency_score}%</span>
                </div>
                <Progress
                  value={analyticsData.goal_progress.consistency_score}
                  className='h-3'
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Charts Row */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8'>
          {/* Daily Calorie Trends */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <BarChart3 className='h-5 w-5' />
                Daily Calorie Trends
              </CardTitle>
              <CardDescription>
                Last 14 days calorie intake vs target
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='h-80'>
                <ResponsiveContainer
                  width='100%'
                  height='100%'
                >
                  <AreaChart data={dailyChartData}>
                    <CartesianGrid strokeDasharray='3 3' />
                    <XAxis dataKey='date' />
                    <YAxis />
                    <Tooltip />
                    <Area
                      type='monotone'
                      dataKey='target'
                      stackId='1'
                      stroke='#e5e7eb'
                      fill='#f3f4f6'
                      name='Target'
                    />
                    <Area
                      type='monotone'
                      dataKey='calories'
                      stackId='2'
                      stroke='#3b82f6'
                      fill='#3b82f6'
                      fillOpacity={0.6}
                      name='Consumed'
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Macronutrient Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <PieIcon className='h-5 w-5' />
                Macronutrient Distribution
              </CardTitle>
              <CardDescription>
                Average breakdown of your macronutrients
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='h-80'>
                <ResponsiveContainer
                  width='100%'
                  height='100%'
                >
                  <RechartsPieChart>
                    <Pie
                      data={pieChartData}
                      cx='50%'
                      cy='50%'
                      innerRadius={60}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey='value'
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.color}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => `${Math.round(value as number)}%`}
                    />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
              <div className='flex justify-center gap-6 mt-4'>
                {pieChartData.map((entry, index) => (
                  <div
                    key={index}
                    className='flex items-center gap-2'
                  >
                    <div
                      className='w-3 h-3 rounded-full'
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className='text-sm text-muted-foreground'>
                      {entry.name}: {Math.round(entry.value)}%
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Nutrition Summary */}
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <Users className='h-5 w-5' />
              Nutrition Summary
            </CardTitle>
            <CardDescription>
              Your average daily nutrition intake breakdown
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-2 md:grid-cols-5 gap-6'>
              <div className='text-center'>
                <div className='text-2xl font-bold text-blue-600'>
                  {analyticsData.nutrition_averages.calories}
                </div>
                <div className='text-sm text-muted-foreground'>Calories</div>
              </div>
              <div className='text-center'>
                <div className='text-2xl font-bold text-emerald-600'>
                  {analyticsData.nutrition_averages.protein}g
                </div>
                <div className='text-sm text-muted-foreground'>Protein</div>
              </div>
              <div className='text-center'>
                <div className='text-2xl font-bold text-orange-600'>
                  {analyticsData.nutrition_averages.carbs}g
                </div>
                <div className='text-sm text-muted-foreground'>Carbs</div>
              </div>
              <div className='text-center'>
                <div className='text-2xl font-bold text-red-600'>
                  {analyticsData.nutrition_averages.fat}g
                </div>
                <div className='text-sm text-muted-foreground'>Fat</div>
              </div>
              <div className='text-center'>
                <div className='text-2xl font-bold text-purple-600'>
                  {analyticsData.nutrition_averages.fiber}g
                </div>
                <div className='text-sm text-muted-foreground'>Fiber</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
