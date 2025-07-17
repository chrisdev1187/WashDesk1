# 🚗 WasDesk - Car Wash Management System

A comprehensive car wash business management system built with Next.js, featuring booking management, customer loyalty programs, marketing tools, and subscription-based monetization.

## ✨ Features

### 🎯 Core Features
- **Booking Management**: Create and manage car wash bookings and walk-in sales
- **Queue Management**: Real-time queue system with position tracking
- **Customer Database**: Comprehensive customer management with vehicle tracking
- **Calendar View**: Visual booking calendar with drag-and-drop functionality
- **Valet Services**: Dedicated valet service management
- **Cash-Up Reports**: Daily financial reports and analytics
- **Receipt Generation**: Professional receipt printing and emailing

### 💎 Premium Features
- **Marketing Tools**: Bulk SMS campaigns with TextBee integration
- **Loyalty Programs**: Customer loyalty tiers and reward systems
- **Advanced Analytics**: Detailed business performance insights
- **Subscription Management**: Multi-tier subscription plans
- **User Management**: Role-based access control

### 🔧 Technical Features
- **Real-time Search**: Live customer search with debouncing
- **Responsive Design**: Mobile-first responsive interface
- **Database Management**: SQLite with migration scripts
- **API-First Architecture**: RESTful API endpoints
- **Authentication Ready**: Vercel Auth integration ready

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/wasdesk.git
   cd wasdesk
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   node create-subscription-tables.js
   node setup-vercel-users.js
   ```

4. **Create environment file**
   ```bash
   cp .env.example .env.local
   ```
   
   Add your configuration:
   ```env
   # Database
   DATABASE_URL=./database.sqlite
   
   # TextBee SMS (Optional)
   TEXTBEE_API_KEY=your_textbee_api_key
   TEXTBEE_DEVICE_ID=your_device_id
   
   # Paystack (Optional)
   PAYSTACK_SECRET_KEY=your_paystack_secret_key
   PAYSTACK_PUBLIC_KEY=your_paystack_public_key
   
   # JWT Secret
   JWT_SECRET=your_jwt_secret_key
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📋 Default Login

For first-time setup, use these default credentials:
- **Email**: admin@wasdesk.com
- **Password**: (any password works for default admin)

## 🏗️ Project Structure

```
wasdesk/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API endpoints
│   │   ├── booking/           # Booking page
│   │   ├── calendar/          # Calendar view
│   │   ├── dashboard/         # Dashboard
│   │   ├── marketing-page/    # Marketing tools
│   │   ├── onboarding-page/   # User onboarding
│   │   ├── pricing-page/      # Subscription plans
│   │   ├── profile/           # User profile
│   │   └── settings/          # Application settings
│   ├── components/            # Reusable components
│   ├── contexts/              # React contexts
│   └── lib/                   # Database and utilities
├── data/                      # Data files
├── logs/                      # Application logs
└── scripts/                   # Database migration scripts
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/signin` - User login
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signout` - User logout

### Bookings
- `GET /api/getBookings` - Fetch all bookings
- `POST /api/createBooking` - Create new booking
- `PUT /api/updateBookingStatus` - Update booking status

### Customers
- `GET /api/searchCustomers` - Search customers
- `POST /api/createCustomer` - Create new customer

### Services
- `GET /api/getWashTypes` - Fetch wash types
- `GET /api/getAdditionalServices` - Fetch additional services
- `GET /api/getValetServices` - Fetch valet services

### Marketing
- `GET /api/getMarketingCustomers` - Fetch customers for marketing
- `POST /api/sendMarketingSms` - Send bulk SMS

### Subscriptions
- `GET /api/checkSubscription` - Check user subscription
- `POST /api/create-subscription` - Initialize payment
- `POST /api/verify-payment` - Verify payment

## 🎨 Customization

### Styling
The project uses Tailwind CSS for styling. Customize the design by modifying:
- `tailwind.config.js` - Tailwind configuration
- `src/app/globals.css` - Global styles

### Database
The project uses SQLite. To modify the database schema:
1. Create a new migration script
2. Run the script to update the database
3. Update relevant API endpoints

### Features
To add new features:
1. Create new API endpoints in `src/app/api/`
2. Add new pages in `src/app/`
3. Create reusable components in `src/components/`

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy automatically

### Other Platforms
The project can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## 🔐 Security

### Environment Variables
Never commit sensitive information. Use environment variables for:
- API keys
- Database credentials
- JWT secrets
- Payment gateway keys

### Authentication
The project is ready for Vercel Auth integration. To enable:
1. Install Vercel Auth: `npm install @vercel/auth`
2. Configure your auth provider
3. Update the AuthContext

## 📊 Database Schema

### Core Tables
- `users` - User accounts and profiles
- `clients` - Customer information
- `vehicles` - Vehicle details
- `bookings` - Booking records
- `booking_items` - Services in bookings

### Service Tables
- `wash_types` - Available wash services
- `additional_services` - Extra services
- `valet_services` - Valet service types
- `tuckshop_items` - Shop items

### Business Tables
- `company_settings` - Business configuration
- `loyalty_tiers` - Loyalty program tiers
- `user_subscriptions` - User subscription data
- `payment_records` - Payment history

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation in `/src/app/documentation`
- Review the API endpoints in `/src/app/api`

## 🗺️ Roadmap

- [ ] Vercel Auth integration
- [ ] Multi-location support
- [ ] Advanced reporting
- [ ] Mobile app
- [ ] Integration with payment gateways
- [ ] Customer portal
- [ ] Employee management
- [ ] Inventory management

---

**Built with ❤️ for car wash businesses**