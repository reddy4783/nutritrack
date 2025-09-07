export type Language = 'en' | 'ga';

interface Translations {
  [key: string]: {
    en: string;
    ga: string;
  };
}

const translations: Translations = {
  'auth.signup.diabetes': { en: 'Diabetes', ga: 'Diaibéiteas' },
  'auth.signup.highBloodPressure': {
    en: 'High Blood Pressure',
    ga: 'Brú Fola Ard',
  },
  'auth.signup.bloodSugarIssues': {
    en: 'Blood Sugar Issues',
    ga: 'Fadhbanna Siúcra Fola',
  },
  'auth.signup.heartDisease': { en: 'Heart Disease', ga: 'Galar Croí' },
  'auth.signup.highCholesterol': {
    en: 'High Cholesterol',
    ga: 'Colaistéaról Ard',
  },
  'auth.signup.thyroidDisorder': {
    en: 'Thyroid Disorder',
    ga: 'Neamhord Faireog Thíoróideach',
  },
  'auth.signup.pcos': { en: 'PCOS', ga: 'SPCÓ' },
  'auth.signup.obesity': { en: 'Obesity', ga: 'Murtall' },
  'auth.signup.osteoporosis': { en: 'Osteoporosis', ga: 'Oistéapóróis' },
  'auth.signup.digestiveIssues': {
    en: 'Digestive Issues',
    ga: 'Fadhbanna Díleá',
  },
  'auth.signup.lactoseIntolerance': {
    en: 'Lactose Intolerance',
    ga: 'Neamhfhulaingt Laictéis',
  },
  'auth.signup.foodAllergies': { en: 'Food Allergies', ga: 'Ailléirgí Bia' },
  'auth.signup.celiacDisease': { en: 'Celiac Disease', ga: 'Galar Céiliach' },
  'auth.signup.anemia': { en: 'Anemia', ga: 'Ainéime' },
  'auth.signup.kidneyDisease': { en: 'Kidney Disease', ga: 'Galar Duáin' },
  'auth.signup.liverDisease': { en: 'Liver Disease', ga: 'Galar Ae' },

  // Navigation
  'nav.home': { en: 'Home', ga: 'Baile' },
  'nav.dashboard': { en: 'Dashboard', ga: 'Deais' },
  'nav.recipes': {
    en: 'Recipes Info',
    ga: 'Oidis',
  },
  'nav.ingredients': { en: 'Ingredients', ga: 'Eolas Bia' },
  'nav.analytics': { en: 'Analytics', ga: 'Anailis' },
  'nav.login': { en: 'Login', ga: 'Logáil Isteach' },
  'nav.signup': { en: 'Sign Up', ga: 'Cláraigh' },
  'nav.logout': { en: 'Logout', ga: 'Logáil Amach' },
  'nav.myAccount': { en: 'My Account', ga: 'Mo Chuntas' },
  'nav.userSettings': { en: 'User Settings', ga: 'Socruithe Úsáideora' },

  // Common
  'common.loading': { en: 'Loading...', ga: 'Ag Lódáil...' },
  'common.save': { en: 'Save', ga: 'Sábháil' },
  'common.cancel': { en: 'Cancel', ga: 'Cealaigh' },
  'common.edit': { en: 'Edit', ga: 'Cuir in Eagar' },
  'common.delete': { en: 'Delete', ga: 'Scrios' },
  'common.confirm': { en: 'Confirm', ga: 'Deimhnigh' },
  'common.back': { en: 'Back', ga: 'Ar Ais' },
  'common.next': { en: 'Next', ga: 'Ar Aghaidh' },
  'common.previous': { en: 'Previous', ga: 'Roimhe Seo' },
  'common.submit': { en: 'Submit', ga: 'Cuir Isteach' },
  'common.close': { en: 'Close', ga: 'Dún' },
  'auth.signup.vegetarian': {
    en: 'Vegetarian',
    ga: 'Veigeatóir',
  },
  'auth.signup.vegan': {
    en: 'Vegan',
    ga: 'Véigeánach',
  },
  'auth.signup.non_vegetarian': {
    en: 'Non-Vegetarian',
    ga: 'Neamh-Veigeatóir',
  },
  'auth.signup.pescatarian': {
    en: 'Pescatarian',
    ga: 'Iascach',
  },
  'auth.signup.keto': {
    en: 'Keto',
    ga: 'Keto',
  },
  'auth.signup.paleo': {
    en: 'Paleo',
    ga: 'Paleo',
  },
  'auth.signup.mediterranean': {
    en: 'Mediterranean',
    ga: 'Meánmhara',
  },
  'auth.signup.gluten_free': {
    en: 'Gluten-Free',
    ga: 'Gan Ghlútan',
  },

  //language
  'language.english': {
    en: 'English',
    ga: 'Béarla',
  },
  'language.irish': {
    en: 'Irish',
    ga: 'Gaeilge',
  },

  // Auth
  'auth.login.title': { en: 'Login', ga: 'Logáil Isteach' },
  'auth.login.subtitle': {
    en: 'Welcome back to NutriTrack',
    ga: 'Fáilte ar ais chuig NutriTrack',
  },
  'auth.login.email': { en: 'Email', ga: 'Ríomhphost' },
  'auth.login.password': { en: 'Password', ga: 'Pasfhocal' },
  'auth.login.forgotPassword': {
    en: 'Forgot password?',
    ga: 'Dearmad pasfhocal?',
  },
  'auth.login.signInButton': { en: 'Sign In', ga: 'Sínigh Isteach' },
  'auth.login.signInWithGoogle': {
    en: 'Sign in with Google',
    ga: 'Sínigh isteach le Google',
  },
  'auth.login.noAccount': {
    en: "Don't have an account?",
    ga: 'Níl cuntas agat?',
  },
  'auth.login.signUp': { en: 'Sign up', ga: 'Cláraigh' },

  'auth.signup.title': { en: 'Create Account', ga: 'Cruthaigh Cuntas' },
  'auth.signup.subtitle': {
    en: 'Join NutriTrack today',
    ga: 'Bí páirteach le NutriTrack inniu',
  },
  'auth.signup.step1': { en: 'Personal Information', ga: 'Eolas Pearsanta' },
  'auth.signup.step2': { en: 'Physical Details', ga: 'Sonraí Fisiciúla' },
  'auth.signup.step3': { en: 'Preferences', ga: 'Roghanna' },
  'auth.signup.step4': { en: 'Health Information', ga: 'Eolas Sláinte' },
  'auth.signup.firstName': { en: 'First Name', ga: 'Ainm' },
  'auth.signup.lastName': { en: 'Last Name', ga: 'Sloinne' },
  'auth.signup.email': { en: 'Email', ga: 'Ríomhphost' },
  'auth.signup.password': { en: 'Password', ga: 'Pasfhocal' },
  'auth.signup.confirmPassword': {
    en: 'Confirm Password',
    ga: 'Deimhnigh Pasfhocal',
  },
  'auth.signup.weightLoss': {
    en: 'Weight Loss',
    ga: 'Cailliúint Meáchain',
  },
  'auth.signup.weightGain': {
    en: 'Weight Gain',
    ga: 'Méadair Meáchain',
  },
  'auth.signup.muscleGain': {
    en: 'Muscle Gain',
    ga: 'Fás Matán',
  },
  'auth.signup.fatLoss': {
    en: 'Fat Loss',
    ga: 'Cailliúint Saill',
  },
  'auth.signup.maintenance': {
    en: 'Maintenance',
    ga: 'Cothabháil',
  },
  'auth.signup.athletic': {
    en: 'Athletic Performance',
    ga: 'Feidhmíocht Lúthchleasaíochta',
  },
  'auth.signup.generalHealth': {
    en: 'General Health',
    ga: 'Sláinte Ghinearálta',
  },

  'auth.signup.age': { en: 'Age', ga: 'Aois' },
  'auth.signup.weight': { en: 'Weight (kg)', ga: 'Meáchan (kg)' },
  'auth.signup.height': { en: 'Height (cm)', ga: 'Airde (cm)' },
  'auth.signup.gender': { en: 'Gender', ga: 'Inscne' },
  'auth.signup.male': { en: 'Male', ga: 'Fireann' },
  'auth.signup.female': { en: 'Female', ga: 'Baineann' },
  'auth.signup.other': { en: 'Other', ga: 'Eile' },
  'auth.signup.foodPreference': { en: 'Food Preference', ga: 'Rogha Bia' },
  'auth.signup.glutenfree': { en: 'Gluten-Free', ga: 'Saor ó Ghlútan' },
  'auth.signup.fitnessGoal': { en: 'Fitness Goal', ga: 'Sprioc Folláine' },
  'auth.signup.none': {
    en: 'Little/no exercise',
    ga: 'Beagán/gan aon aclaíocht',
  },
  'auth.signup.light': {
    en: 'Light exercise',
    ga: 'Aclaíocht Éadrom',
  },
  'auth.signup.moderateActive': {
    en: 'Moderately Active',
    ga: 'Measartha Gníomhach',
  },
  'auth.signup.moderate3_5': {
    en: 'Moderate exercise (3-5 days/wk)',
    ga: 'Aclaíocht Mheasartha (3-5 lá sa tseachtain)',
  },
  'auth.signup.veryActive': {
    en: 'Very active (6-7 days/wk)',
    ga: 'An-ghníomhach (6-7 lá sa tseachtain)',
  },
  'auth.signup.extraActive': {
    en: 'Extra active (very active & physical job)',
    ga: 'Ró-ghníomhach (an-ghníomhach & post fisiciúil)',
  },

  'auth.signup.activityLevel': {
    en: 'Activity Level',
    ga: 'Leibhéal Gníomhaíochta',
  },
  'auth.signup.sedentary': { en: 'Sedentary', ga: 'Suiteach' },
  'auth.signup.lightlyActive': { en: 'Lightly Active', ga: 'Beagán Gníomhach' },
  'auth.signup.moderatelyActive': {
    en: 'Moderately Active',
    ga: 'Measartha Gníomhach',
  },
  'auth.signup.healthConditions': {
    en: 'Health Conditions',
    ga: 'Coinníollacha Sláinte',
  },
  'auth.signup.otherHealthConditions': {
    en: 'Other Health Conditions',
    ga: 'Coinníollacha Sláinte Eile',
  },
  'auth.signup.otherHealthConditionsPlaceholder': {
    en: 'Please describe any other health conditions...',
    ga: 'Déan cur síos ar aon choinníollacha sláinte eile...',
  },
  'auth.signup.createAccount': { en: 'Create Account', ga: 'Cruthaigh Cuntas' },
  'auth.signup.signUpWithGoogle': {
    en: 'Sign up with Google',
    ga: 'Cláraigh le Google',
  },
  'auth.signup.alreadyHaveAccount': {
    en: 'Already have an account?',
    ga: 'An bhfuil cuntas agat cheana?',
  },
  'auth.signup.signIn': { en: 'Sign in', ga: 'Sínigh isteach' },

  'auth.forgotPassword.title': {
    en: 'Forgot Password',
    ga: 'Dearmad Pasfhocal',
  },

  'auth.forgotPassword.description': {
    en: "Enter your email address and we'll send you a link to reset your password.",
    ga: 'Cuir isteach do sheoladh ríomhphoist agus seolfaimid nasc chugat chun do phasfhocal a athshocrú.',
  },
  'auth.forgotPassword.sendResetEmail': {
    en: 'Send Reset Email',
    ga: 'Seol Ríomhphost Athshocraithe',
  },
  'auth.forgotPassword.sending': { en: 'Sending...', ga: 'Ag Seoladh...' },
  'auth.forgotPassword.emailSent': {
    en: 'Email Sent!',
    ga: 'Ríomhphost Seolta!',
  },
  'auth.forgotPassword.checkEmail': {
    en: 'Check your email for password reset instructions.',
    ga: 'Seiceáil do ríomhphost le haghaidh treoracha athshocraithe pasfhocail.',
  },
  'auth.forgotPassword.emailSentTo': {
    en: 'We sent a password reset link to:',
    ga: 'Sheol muid nasc athshocraithe pasfhocail chuig:',
  },
  'auth.forgotPassword.tryDifferentEmail': {
    en: 'Try Different Email',
    ga: 'Bain Triail as Ríomhphost Eile',
  },
  'auth.forgotPassword.backToLogin': {
    en: 'Back to Login',
    ga: 'Ar Ais chuig Logáil Isteach',
  },
  'auth.forgotPassword.didntReceive': {
    en: "Didn't receive the email?",
    ga: 'Níor fuair tú an ríomhphost?',
  },
  'auth.forgotPassword.resendEmail': { en: 'Resend', ga: 'Athsheol' },
  'auth.forgotPassword.rememberPassword': {
    en: 'Remember your password?',
    ga: 'An cuimhin leat do phasfhocal?',
  },

  // Dashboard
  'dashboard.title': { en: 'Your Health Dashboard', ga: 'Do Dheais Sláinte' },
  'dashboard.welcome': { en: 'Welcome', ga: 'Fáilte' },
  'dashboard.healthSummary': { en: 'Health Summary', ga: 'Achoimre Sláinte' },
  'dashboard.bmi': { en: 'BMI', ga: 'CMC' },
  'dashboard.fitnessGoal': { en: 'Fitness Goal', ga: 'Sprioc Folláine' },
  'dashboard.completed': { en: 'completed', ga: 'críochnaithe' },
  'dashboard.dietPlan': { en: "Today's Diet Plan", ga: 'Plean Aiste Inniu' },
  'dashboard.regeneratePlan': {
    en: 'Regenerate Plan',
    ga: 'Athghiniúint Plean',
  },
  'dashboard.editPreferences': {
    en: 'Edit Preferences',
    ga: 'Cuir Roghanna in Eagar',
  },
  'dashboard.breakfast': { en: 'breakfast', ga: 'bricfeasta' },
  'dashboard.lunch': { en: 'lunch', ga: 'lón' },
  'dashboard.dinner': { en: 'dinner', ga: 'dinnéar' },
  'dashboard.snacks': { en: 'snacks', ga: 'sneaiceanna' },
  'dashboard.calories': { en: 'Calories', ga: 'Calraí' },
  'dashboard.protein': { en: 'Protein', ga: 'Próitéin' },
  'dashboard.carbs': { en: 'Carbs', ga: 'Carbaihiodráití' },
  'dashboard.fats': { en: 'Fats', ga: 'Saillte' },
  'dashboard.weightProgress': {
    en: 'Weight Progress',
    ga: 'Dul Chun Cinn Meáchain',
  },
  'dashboard.calorieIntake': { en: 'Calorie Intake', ga: 'Ionchur Calraí' },
  'dashboard.recipeSuggestions': {
    en: 'Recipe Suggestions',
    ga: 'Moltaí Oidis',
  },
  'dashboard.startCooking': {
    en: 'Start Cooking',
    ga: 'Tosaigh ag Cócaireacht',
  },
  'dashboard.reminders': { en: 'Reminders', ga: 'Meabhrúcháin' },
  'dashboard.hydrationReminder': {
    en: 'Hydration Reminder',
    ga: 'Meabhrúchán Hiodráithe',
  },
  'dashboard.drinkWater': {
    en: 'Time to drink some water!',
    ga: 'Am le huisce a ól!',
  },
  'dashboard.aiTip': { en: 'AI Tip', ga: 'Leid AI' },
  'dashboard.fiberTip': {
    en: 'Add more fiber to your diet for better digestion.',
    ga: 'Cuir níos mó snáithín le do aiste bia le haghaidh díleá níos fearr.',
  },
  'dashboard.healthInsights': { en: 'Health Insights', ga: 'Léargais Sláinte' },
  'dashboard.weeklyTrend': { en: 'Weekly Trend', ga: 'Treocht Seachtainiúil' },
  'dashboard.improvingHydration': {
    en: 'Your hydration levels are improving!',
    ga: 'Tá do leibhéil hiodráithe ag feabhsú!',
  },
  'dashboard.downloadReport': {
    en: 'Download Report',
    ga: 'Íoslódáil Tuairisc',
  },
  'dashboard.profile': { en: 'Profile', ga: 'Próifíl' },
  'dashboard.settings': { en: 'Settings', ga: 'Socruithe' },

  // Profile
  'profile.title': { en: 'Profile', ga: 'Próifíl' },
  'profile.personalInfo': { en: 'Personal Information', ga: 'Eolas Pearsanta' },
  'profile.preferences': { en: 'Preferences', ga: 'Roghanna' },
  'profile.healthInfo': { en: 'Health Information', ga: 'Eolas Sláinte' },

  'home.aiPoweredNutrition': {
    en: 'AI-Powered Nutrition',
    ga: 'Cothú Cumasaithe ag AI',
  },
  'home.transformYour': {
    en: 'Transform your',
    ga: 'Athraigh do',
  },
  'home.healthJourney': {
    en: 'health journey',
    ga: 'thuras sláinte',
  },
  'home.subtitle': {
    en: 'Take control of your health with personalized, expert-approved plans.',
    ga: 'Glac smacht ar do shláinte le pleananna pearsantaithe, ceadaithe ag saineolaithe.',
  },
  'home.happyUsers': {
    en: 'Happy Users',
    ga: 'Úsáideoirí Sásta',
  },
  'home.successRate': {
    en: 'Success Rate',
    ga: 'Ráta Ratha',
  },
  'home.rating': {
    en: 'Rating',
    ga: 'Rátáil',
  },
  'home.getStarted': {
    en: 'Get Started',
    ga: 'Tosaigh Anois',
  },
  'home.learnMore': {
    en: 'Learn More',
    ga: 'Foghlaim Níos Mó',
  },
  'home.secureData': {
    en: 'Secure Data',
    ga: 'Sonraí Slána',
  },
  'home.expertApproved': {
    en: 'Expert Approved',
    ga: 'Ceadaithe ag Saineolaithe',
  },
  'home.mobileReady': {
    en: 'Mobile Ready',
    ga: 'Réidh don Soghluaiste',
  },
  'home.personalizedPlans': {
    en: 'Personalized Plans',
    ga: 'Pleananna Pearsantaithe',
  },
  'home.healthFocused': {
    en: 'Health Focused',
    ga: 'Dírithe ar Shláinte',
  },
  'home.aiPowered': {
    en: 'AI Powered',
    ga: 'Cumasaithe ag AI',
  },
  'home.simpleProcess': {
    en: 'Simple Process',
    ga: 'Próiseas Simplí',
  },
  'home.howItWorks': {
    en: 'How It Works',
    ga: 'Conas a Oibríonn Sé',
  },
  'home.howItWorksDescription': {
    en: 'Just follow 3 simple steps to get your personalized nutrition plan.',
    ga: 'Lean na 3 chéim shimplí chun do phlean cothaithe pearsantaithe a fháil.',
  },
  'home.step1Title': {
    en: 'Step 1: Sign Up',
    ga: 'Céim 1: Cláraigh',
  },
  'home.step1Description': {
    en: 'Create your profile and answer some quick health questions.',
    ga: 'Cruthaigh do phróifíl agus freagair roinnt ceisteanna tapa sláinte.',
  },
  'home.step2Title': {
    en: 'Step 2: Get Matched',
    ga: 'Céim 2: Faigh Meaitseáil',
  },
  'home.step2Description': {
    en: 'Our AI recommends a plan tailored to your goals.',
    ga: 'Molann ár AI plean atá oiriúnaithe do do spriocanna.',
  },
  'home.step3Title': {
    en: 'Step 3: Start Your Journey',
    ga: 'Céim 3: Tosaigh do Thuras',
  },
  'home.step3Description': {
    en: 'Track your progress and update your plan as you grow.',
    ga: 'Rianaigh do dhul chun cinn agus nuashonraigh do phlean de réir mar a fhásann tú.',
  },
  'home.getStartedToday': {
    en: 'Get Started Today',
    ga: 'Tosaigh Inniu',
  },
  'home.readyToTransform': {
    en: 'Ready to transform your health?',
    ga: 'Réidh le do shláinte a athrú?',
  },
  'home.ctaDescription': {
    en: 'Start your journey with NutraCoach and take control of your nutrition.',
    ga: 'Tosaigh do thuras le NutraCoach agus glac smacht ar do chothú.',
  },
  'home.startYourJourney': {
    en: 'Start Your Journey',
    ga: 'Tosaigh do Thuras',
  },
  'home.exploreFeatures': {
    en: 'Explore Features',
    ga: 'Fiosraigh na Gnéithe',
  },
  'auth.completeProfile.title': {
    en: 'Complete Your Profile',
    ga: 'Críochnaigh Do Phróifíl',
  },
  'auth.completeProfile.welcome': {
    en: 'Welcome to your profile setup',
    ga: 'Fáilte chuig do shocrú próifíle',
  },
  'common.step': {
    en: 'Step',
    ga: 'Céim',
  },
  'common.of': {
    en: 'of',
    ga: 'de',
  },
  'auth.signup.selectGender': {
    en: 'Select Gender',
    ga: 'Roghnaigh Inscne',
  },
  'auth.signup.selectFoodPreference': {
    en: 'Select Food Preference',
    ga: 'Roghnaigh Bhéil Bia',
  },
  'auth.signup.selectFitnessGoal': {
    en: 'Select Fitness Goal',
    ga: 'Roghnaigh Sprioc Aclaíochta',
  },
  'auth.signup.selectActivityLevel': {
    en: 'Select Activity Level',
    ga: 'Roghnaigh Leibhéal Gníomhaíochta',
  },
  'messages.profileCompletedSuccessfully': {
    en: 'Profile completed successfully!',
    ga: 'Críochnaíodh an próifíl go rathúil!',
  },
  'auth.completeProfile.complete': {
    en: 'Complete',
    ga: 'Críochnú',
  },
  // Settings
  'settings.title': { en: 'Settings', ga: 'Socruithe' },
  'settings.general': { en: 'General', ga: 'Ginearálta' },
  'settings.notifications': { en: 'Notifications', ga: 'Fógraí' },
  'settings.privacy': { en: 'Privacy', ga: 'Príobháideacht' },
  'settings.account': { en: 'Account', ga: 'Cuntas' },
  'settings.language': { en: 'Language', ga: 'Teanga' },
  'settings.theme': { en: 'Theme', ga: 'Téama' },
  'settings.emailNotifications': {
    en: 'Email Notifications',
    ga: 'Fógraí Ríomhphoist',
  },
  'settings.pushNotifications': { en: 'Push Notifications', ga: 'Brúfhógraí' },
  'settings.dataExport': { en: 'Export Data', ga: 'Easpórtáil Sonraí' },
  'settings.deleteAccount': { en: 'Delete Account', ga: 'Scrios Cuntas' },

  // Messages
  'messages.loginRequired': {
    en: 'Please log in to access this page',
    ga: 'Logáil isteach le rochtain a fháil ar an leathanach seo',
  },
  'messages.loginSuccessful': {
    en: 'Login successful!',
    ga: "D'éirigh leis an logáil isteach!",
  },
  'messages.loginFailed': {
    en: 'Login failed. Please try again.',
    ga: 'Theip ar an logáil isteach. Bain triail eile as.',
  },
  'messages.logoutSuccessful': {
    en: 'Logged out successfully',
    ga: 'Logáladh amach go rathúil',
  },
  'messages.logoutFailed': {
    en: 'Logout failed',
    ga: 'Theip ar an logáil amach',
  },
  'messages.signupSuccessful': {
    en: 'Account created successfully!',
    ga: 'Cruthaíodh an cuntas go rathúil!',
  },
  'messages.signupFailed': {
    en: 'Failed to create account. Please try again.',
    ga: 'Theip ar chruthú an chuntais. Bain triail eile as.',
  },
  'messages.profileUpdated': {
    en: 'Profile updated successfully!',
    ga: 'Nuashonraíodh an phróifíl go rathúil!',
  },
  'messages.profileUpdateFailed': {
    en: 'Failed to update profile',
    ga: 'Theip ar nuashonrú na próifíle',
  },
  'messages.settingUpdated': {
    en: 'Setting updated successfully!',
    ga: 'Nuashonraíodh an socrú go rathúil!',
  },
  'messages.emailRequired': {
    en: 'Email is required',
    ga: 'Tá ríomhphost riachtanach',
  },
  'messages.passwordResetEmailSent': {
    en: 'Password reset email sent!',
    ga: 'Seol ríomhphost athshocraithe pasfhocail!',
  },
  'messages.passwordResetFailed': {
    en: 'Failed to send password reset email',
    ga: 'Theip ar sheoladh ríomhphost athshocraithe pasfhocail',
  },
  'messages.userNotFound': {
    en: 'User not found. Please create an account first.',
    ga: 'Níor aimsíodh úsáideoir. Cruthaigh cuntas ar dtús.',
  },
  'messages.invalidEmail': {
    en: 'Invalid email address',
    ga: 'Seoladh ríomhphoist neamhbhailí',
  },
  'messages.dataExportStarted': {
    en: 'Data export started',
    ga: 'Tosaíodh easpórtáil sonraí',
  },
  'messages.accountDeletionInitiated': {
    en: 'Account deletion initiated',
    ga: 'Tosaíodh scriosadh an chuntais',
  },
  'messages.accountDeletionFailed': {
    en: 'Failed to delete account',
    ga: 'Theip ar scriosadh an chuntais',
  },
};

export function getTranslation(
  key: string,
  language: Language,
  fallback?: string
): string {
  const translation = translations[key];
  if (!translation) {
    console.warn(`Translation missing for key: ${key}`);
    return fallback || key;
  }
  return translation[language] || translation.en || fallback || key;
}

export function getSupportedLanguages(): {
  code: Language;
  name: string;
  nativeName: string;
}[] {
  return [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'ga', name: 'Irish', nativeName: 'Gaeilge' },
  ];
}
