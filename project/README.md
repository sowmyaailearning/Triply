# Triply - AI Travel Planner 🌍

A modern, AI-powered travel planning application that helps you create perfect itineraries in seconds.

## ✨ Features

- **🤖 AI-Powered Planning**: Smart algorithms create personalized itineraries
- **💰 Smart Budgeting**: Real-time currency conversion and cost tracking
- **📅 Interactive Calendar**: Visual trip planning with date markers
- **🗺️ Places Discovery**: Curated destinations and hidden gems
- **💬 Travel Assistant**: AI chat support for travel questions
- **📱 Responsive Design**: Works perfectly on all devices

## 🚀 Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS with custom design system
- **Database**: Supabase (PostgreSQL)
- **AI**: OpenAI GPT-4 for itinerary generation
- **Icons**: Lucide React
- **Routing**: React Router DOM

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account
- OpenAI API key

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/triply.git
   cd triply
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Fill in your environment variables:
   ```env
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   VITE_OPENAI_API_KEY=your-openai-api-key
   ```

4. **Database Setup**
   - Run the SQL migrations in your Supabase dashboard
   - Tables: trips, itinerary_days, itinerary_activities, expenses

5. **Start Development Server**
   ```bash
   npm run dev
   ```

## 📁 Project Structure

```
triply/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── CalendarView.tsx
│   │   ├── BudgetModule.tsx
│   │   └── ...
│   ├── pages/              # Route components
│   │   ├── Home.tsx
│   │   ├── NewTrip.tsx
│   │   └── ...
│   ├── lib/                # Utilities & services
│   │   ├── supabaseClient.js
│   │   ├── openaiClient.js
│   │   └── ...
│   └── styles/             # Global styles
├── public/                 # Static assets
└── supabase/              # Database migrations
```

## 🎯 Key Features Explained

### AI Trip Planning
- Input destination, dates, and preferences
- AI generates detailed day-by-day itineraries
- Smart activity suggestions based on location

### Budget Management
- Real-time currency conversion
- Cost estimation per activity
- Budget breakdown and tracking

### Interactive Calendar
- Visual trip timeline
- Click dates to see trip details
- Color-coded trip indicators

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on every push

### Netlify
1. Connect repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Add environment variables

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- Supabase for backend infrastructure
- Tailwind CSS for styling system
- Lucide for beautiful icons

## 📞 Support

If you have any questions or need help, please open an issue or contact the maintainers.

---

**Made with ❤️ for travelers worldwide**