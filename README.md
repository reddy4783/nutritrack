# NutriTrack - AI-Powered Nutrition Tracking Application

A comprehensive full-stack nutrition tracking application that combines machine learning-powered meal recommendations with an intuitive user interface for personalized nutrition management.

## 🚀 Features

- **AI-Powered Meal Planning**: XGBoost-based fitness goal classification and personalized recommendations
- **Comprehensive Nutrition Tracking**: Detailed macro and micronutrient analysis
- **Recipe Discovery**: Extensive recipe database with smart search and filtering
- **User Analytics**: Interactive charts and progress visualization
- **Ingredient Intelligence**: Smart ingredient suggestions with nutritional data
- **Responsive Design**: Optimized for all devices with modern UI/UX
- **Secure Authentication**: Firebase-based authentication system
- **Multi-language Support**: Internationalization with i18n

## 🏗️ Architecture

### Backend (Python/FastAPI)

- **Framework**: FastAPI with async support
- **Database**: Google Cloud Firestore
- **ML Models**: XGBoost, K-Means, KNN for recommendations
- **Authentication**: Firebase Admin SDK
- **Data Sources**: Kaggle Food.com dataset, Open Food Facts API

### Frontend (Next.js/React)

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Radix UI
- **State Management**: React Context + Hooks
- **Charts**: Recharts for data visualization

## 📁 Project Structure

\`\`\`
NutriTrack/
├── Backend/ # FastAPI backend service
│ ├── Data/ # Dataset files
│ ├── main.py # FastAPI application
│ ├── model.py # ML model implementations
│ ├── auth_service.py # Authentication service
│ └── requirements.txt # Python dependencies
├── Frontend/ # Next.js frontend application
│ ├── app/ # App Router pages
│ ├── components/ # Reusable components
│ ├── lib/ # Utility libraries
│ └── package.json # Node.js dependencies
├── documentation/ # Project documentation
│ ├── main.tex # LaTeX documentation
│ └── references.bib # Bibliography
└── README.md # This file
\`\`\`

## 🚀 Quick Start

### Prerequisites

- Python 3.8+
- Node.js 18+
- Google Cloud service account
- Firebase project

### Backend Setup

\`\`\`bash
cd Backend
python -m venv env
env\Scripts\activate # Windows
pip install -r requirements.txt
$env:GOOGLE_APPLICATION_CREDENTIALS = "$(Resolve-Path 'service.json')"
uvicorn main:app --reload --port 8000
\`\`\`

### Frontend Setup

\`\`\`bash
cd Frontend
npm install

# Configure .env.local with Firebase credentials

npm run dev
\`\`\`

### Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## 🤖 Machine Learning Models

### XGBoost Classifier

- **Purpose**: Fitness goal prediction
- **Accuracy**: 85% on validation set
- **Features**: Demographics, activity level, dietary preferences

### K-Means Clustering

- **Purpose**: User segmentation
- **Clusters**: 5 distinct user groups
- **Features**: BMI, activity patterns, dietary restrictions

### KNN Recommender

- **Purpose**: Recipe recommendations
- **Similarity**: Cosine similarity on nutritional vectors
- **Performance**: High precision for personalized suggestions

## 📊 Data Sources

- **Kaggle Food.com Dataset**: 180K+ recipes with user reviews
- **Open Food Facts API**: Real-time ingredient suggestions
- **Synthetic User Data**: Generated dataset for ML training

## 🛠️ Technology Stack

**Backend Technologies:**

- FastAPI, Python 3.8+
- Google Cloud (Firestore, Storage)
- scikit-learn, XGBoost, pandas
- Firebase Admin SDK

**Frontend Technologies:**

- Next.js 14, React 19, TypeScript
- Tailwind CSS, Radix UI, shadcn/ui
- Recharts, Framer Motion
- Firebase Authentication

## 📱 Key Features

### Dashboard

- Personalized nutrition overview
- AI-powered meal recommendations
- Progress tracking with interactive charts
- Quick access to common actions

### Recipe Management

- Advanced search and filtering
- Detailed nutritional information
- Personalized recommendations
- Favorite recipes management

### Analytics

- Comprehensive nutrition charts
- Historical progress tracking
- Goal monitoring and insights
- Data export capabilities

### User Profile

- Detailed profile customization
- Dietary preferences and restrictions
- Fitness goal setting
- Privacy and security settings

## 🔒 Security & Privacy

- Firebase Authentication with JWT tokens
- GDPR-compliant data handling
- Secure API endpoints with authentication
- Privacy controls and data export options

## 📈 Performance

- **Frontend**: Optimized with Next.js App Router
- **Backend**: Async FastAPI with efficient ML inference
- **Database**: Firestore with optimized queries
- **Caching**: Strategic caching for improved response times

## 🧪 Testing

### Backend Testing

\`\`\`bash
cd Backend
pytest tests/
\`\`\`

### Frontend Testing

\`\`\`bash
cd Frontend
npm run test
npm run test:coverage
\`\`\`

## 📚 Documentation

Comprehensive documentation is available in the `documentation/` folder, including:

- System architecture and design
- API documentation
- Machine learning model details
- User guide and tutorials

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes with tests
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Kaggle Food.com dataset contributors
- Open Food Facts community
- Firebase and Google Cloud Platform
- Next.js and React communities

---

For detailed setup instructions, see the README files in the Backend and Frontend directories.
