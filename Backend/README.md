# NutriTrack Backend

A FastAPI-based backend service for the NutriTrack nutrition tracking application, featuring machine learning-powered meal recommendations, user authentication, and comprehensive nutrition analysis.

## Features

- **AI-Powered Meal Planning**: XGBoost-based fitness goal classification and personalized meal recommendations
- **User Authentication**: Secure Firebase authentication with JWT token management
- **Nutrition Analysis**: Comprehensive nutritional data processing and analysis
- **Recipe Management**: Integration with Food.com dataset for recipe recommendations
- **Email Services**: Automated email notifications and user communications
- **Data Processing**: Advanced data preprocessing and feature engineering for ML models
- **API Documentation**: Interactive Swagger/OpenAPI documentation

## Technology Stack

- **Framework**: FastAPI (Python web framework)
- **Database**: Google Cloud Firestore
- **Authentication**: Firebase Authentication
- **Machine Learning**: scikit-learn, XGBoost, pandas, numpy
- **Cloud Services**: Google Cloud Storage, Firebase Admin SDK
- **Email**: SMTP email service integration
- **Data Processing**: pandas, numpy for data manipulation

## Project Structure

\`\`\`
Backend/
├── Data/
│ └── users.csv # Local user dataset for ML training
├── auth_service.py # Firebase authentication service
├── email_service.py # Email notification service
├── find_image.py # Image processing utilities
├── main.py # FastAPI application entry point
├── model.py # ML model implementation (XGBoost, K-Means, KNN)
├── model_api.py # ML model API endpoints
├── models.py # Pydantic data models and schemas
├── requirements.txt # Python dependencies
├── service.json # Google Cloud service account credentials
└── utils.py # Utility functions and helpers
\`\`\`

## Setup Instructions

### Prerequisites

- Python 3.8 or higher
- Google Cloud service account credentials
- Firebase project configuration

### Installation Steps and Run Backend

1. **Navigate to the Backend directory**
   \`\`\`bash
   cd Backend
   \`\`\`

2. **Create a Python virtual environment**
   \`\`\`bash
   python -m venv env
   \`\`\`

3. **Activate the virtual environment**

   **Windows:**
   \`\`\`bash
   env\Scripts\activate
   \`\`\`

   **macOS/Linux:**
   \`\`\`bash
   source env/bin/activate
   \`\`\`

4. **Install Python dependencies**
   \`\`\`bash
   pip install -r requirements.txt
   \`\`\`

5. **Configure Google Cloud credentials**

   Place your `service.json` file in the Backend directory, then set the environment variable:

   **Windows PowerShell:**

   ```powershell
   $env:GOOGLE_APPLICATION_CREDENTIALS = "$(Resolve-Path 'service.json')"
   \`\`\`

   **Windows Command Prompt:**
   \`\`\`cmd
   set GOOGLE_APPLICATION_CREDENTIALS=%cd%\service.json
   \`\`\`

   **macOS/Linux:**
   \`\`\`bash
   export GOOGLE_APPLICATION_CREDENTIALS="$(pwd)/service.json"
   \`\`\`

   ```

6. **Start the FastAPI development server**
   \`\`\`bash
   uvicorn main:app --reload --port 8000
   \`\`\`

### Access Points

- **API Server**: `http://localhost:8000`
- **Interactive API Documentation**: `http://localhost:8000/docs`
- **Alternative API Docs**: `http://localhost:8000/redoc`

## API Endpoints

### Authentication

- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `GET /auth/verify` - Token verification

### User Management

- `GET /users/profile` - Get user profile
- `PUT /users/profile` - Update user profile
- `POST /users/goals` - Set fitness goals

### Nutrition & Recipes

- `GET /recipes/recommendations` - Get personalized recipe recommendations
- `POST /nutrition/analyze` - Analyze nutritional content
- `GET /ingredients/search` - Search ingredients database

### Machine Learning

- `POST /ml/predict-goal` - Predict fitness goals using XGBoost
- `GET /ml/user-clusters` - Get user clustering results
- `POST /ml/recipe-similarity` - Find similar recipes using KNN

## Machine Learning Models

### 1. XGBoost Classifier

- **Purpose**: Fitness goal prediction
- **Features**: Age, weight, height, activity level, dietary preferences
- **Performance**: 85% accuracy on validation set

### 2. K-Means Clustering

- **Purpose**: User segmentation
- **Features**: BMI, activity level, dietary restrictions
- **Clusters**: 5 distinct user groups

### 3. KNN Recommender

- **Purpose**: Recipe recommendations
- **Features**: Nutritional content, ingredients, user preferences
- **Similarity**: Cosine similarity on nutritional vectors

## Data Sources

- **Kaggle Food.com Dataset**: Recipe data and user reviews
- **Local Users Dataset**: Synthetic user data for ML training
- **Open Food Facts API**: Ingredient suggestions and nutritional data

## Development

### Running Tests

\`\`\`bash
pytest tests/
\`\`\`

### Code Formatting

\`\`\`bash
black .
flake8 .
\`\`\`

### Environment Variables

Create a `.env` file with:
\`\`\`
GOOGLE_APPLICATION_CREDENTIALS=path/to/service.json
FIREBASE_PROJECT_ID=your-project-id
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
\`\`\`

## Troubleshooting

### Common Issues

1. **Import Errors**: Ensure virtual environment is activated
2. **Authentication Errors**: Verify service.json path and permissions
3. **Port Conflicts**: Change port using `--port` flag
4. **Dependency Issues**: Update pip and reinstall requirements

### Logs

Check application logs for detailed error information:
\`\`\`bash
tail -f logs/app.log
\`\`\`
