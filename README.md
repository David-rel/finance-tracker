# Financial Tracker

A full-featured Next.js application for tracking personal finances, expenses, income, projects, and bank accounts.

## Features

- **Dashboard**: Get an overview of your financial situation at a glance
- **Expense Tracking**: Record and categorize your expenses
- **Income Tracking**: Keep track of all your income sources
- **Project Management**: Group income and expenses by projects with budget tracking
- **Bank Account Management**: Track your bank account balances
- **PostgreSQL Database**: All data is stored in a PostgreSQL database

## Tech Stack

- **Frontend**: Next.js with TypeScript and Tailwind CSS
- **Backend**: Next.js API routes
- **Database**: PostgreSQL (using Neon.tech)
- **Libraries**: pg for PostgreSQL connection

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:
   Create a `.env.local` file with your PostgreSQL database connection details:

```
DATABASE_URL=postgresql://username:password@hostname/database?sslmode=require
PGHOST=hostname
PGUSER=username
PGDATABASE=database
PGPASSWORD=password
```

### Running the Application

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application running.

## Database Initialization

The database tables will be automatically created when you first load the application. The required tables include:

- expenses
- incomes
- projects
- bank_accounts

## Usage

1. Start by adding your bank accounts
2. Create projects to track related expenses and income
3. Record your expenses and income
4. View your financial summary on the dashboard

## License

[MIT](https://choosealicense.com/licenses/mit/)
