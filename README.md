# MyApp - Next.js Multi-Layout Application

A modern web application built with Next.js 14, TypeScript, and Tailwind CSS featuring multiple layouts for different user states and comprehensive API endpoints.

## 🚀 Features

- **Multiple Layouts**: Different layouts for public pages, authentication, and dashboard
- **Authentication System**: Login/signup functionality with context-based state management
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **REST API Endpoints**: JSON REST APIs for user management and authentication
- **TypeScript**: Full TypeScript support for better development experience
- **Modern UI**: Clean and modern user interface with beautiful components

## 📁 Project Structure

```
src/
├── app/
│   ├── api/                    # REST API endpoints
│   │   ├── auth/
│   │   │   └── login/         # Authentication endpoints
│   │   ├── health/            # Health check endpoint
│   │   └── users/             # User management endpoints
│   ├── auth/                  # Authentication pages
│   │   ├── login/            # Login page
│   │   └── signup/           # Signup page
│   ├── component/             # Public component pages
│   │   ├── about/            # About us page
│   │   ├── contact/          # Contact us page
│   │   └── privacy/          # Privacy policy page
│   ├── dashboard/             # Dashboard pages (authenticated)
│   │   ├── profile/          # User profile page
│   │   └── page.tsx          # Main dashboard
│   ├── layout.tsx            # Root layout with AuthProvider
│   └── page.tsx              # Home page (conditional layout)
├── components/
│   └── layouts/              # Layout components
│       ├── AuthLayout.tsx    # Authentication layout
│       ├── DashboardLayout.tsx # Dashboard layout
│       └── PublicLayout.tsx  # Public pages layout
├── lib/
│   └── auth.tsx              # Authentication context and hooks
└── types/
    └── auth.ts               # TypeScript types for authentication
```

## 🎯 Route Structure

- `/` - Home page (shows public layout for guests, dashboard for authenticated users)
- `/component/*` - Public pages (About, Contact, Privacy Policy)
- `/auth/*` - Authentication pages (Login, Signup)
- `/dashboard/*` - Dashboard pages (Profile, Settings, etc.)
- `/api/*` - REST API endpoints

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd nextjs-multi-layout
```

2. Install dependencies:

```bash
npm install
```

3. Run the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🎨 Layouts

### Public Layout (`PublicLayout.tsx`)

- Used for pages accessible to all users
- Features header with navigation and footer
- Includes links to About, Contact, Privacy pages
- Login/Signup buttons in header

### Authentication Layout (`AuthLayout.tsx`)

- Used for login and signup pages
- Centered form layout with clean design
- Back to home link
- Responsive design for mobile and desktop

### Dashboard Layout (`DashboardLayout.tsx`)

- Used for authenticated user pages
- Sidebar navigation with collapsible menu
- Top header with user profile and logout
- Responsive sidebar that hides on mobile

## 🔐 Authentication

The application uses a context-based authentication system:

- **AuthProvider**: Wraps the entire app and provides authentication state
- **useAuth Hook**: Provides authentication methods and user state
- **Local Storage**: Persists user session (in production, use secure cookies)
- **Protected Routes**: Dashboard pages are automatically protected

### Login Credentials (for testing)

- Email: `john@example.com` / Password: `password123`
- Email: `jane@example.com` / Password: `password123`

## 📡 API Endpoints

### Authentication

- `POST /api/auth/login` - User login

### Users

- `GET /api/users` - Get all users (with pagination and search)
- `POST /api/users` - Create new user
- `GET /api/users/[id]` - Get user by ID
- `PUT /api/users/[id]` - Update user
- `DELETE /api/users/[id]` - Delete user

### Health Check

- `GET /api/health` - Application health status

## 🎯 Key Features

### Conditional Home Page

The home page (`/`) automatically shows different content based on authentication status:

- **Guest users**: Public landing page with features and call-to-action
- **Authenticated users**: Dashboard overview with stats and recent activity

### Responsive Design

- Mobile-first approach with Tailwind CSS
- Collapsible sidebar for dashboard on mobile
- Responsive navigation and layouts

### Modern UI Components

- Clean, modern design with consistent spacing
- Beautiful color scheme and typography
- Interactive elements with hover states
- Loading states and form validation

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Deploy automatically

### Other Platforms

The app can be deployed to any platform that supports Next.js:

- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## 🔧 Customization

### Styling

- All styles use Tailwind CSS classes
- Custom colors and components can be added in `tailwind.config.js`
- Layout components can be easily modified

### Adding New Pages

1. Create new page in appropriate directory (`/component`, `/dashboard`, etc.)
2. Use the appropriate layout component
3. Add navigation links if needed

### Adding API Endpoints

1. Create new route file in `/app/api/`
2. Export HTTP methods (GET, POST, PUT, DELETE)
3. Return JSON responses with proper status codes

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For questions or support, please open an issue on GitHub or contact the development team.
