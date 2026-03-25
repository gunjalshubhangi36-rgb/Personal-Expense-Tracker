# Personal Expense Tracker

## Requirement
### Users
-User
-Admin

### Features
-User should be able to register/login/logout
-User should be able to add/view/update/delete income entries
-User should be able to add/view/update/delete expense entries
-User should be able to create and manage categories (Food, Travel, Bills, etc.)
-User should be able to set monthly budget for each category
-User should be able to track total income, total expense and remaining balance
-User should be able to view daily/weekly/monthly reports
-User should be able to filter transactions by date, category and payment mode
-User should be able to upload bill/receipt image for a transaction
-User should be able to view/edit profile

-Admin should be able to view all users
-Admin should be able to view platform analytics summary
-Admin should be able to manage categories (default system categories)

### Architecture
-Backend Application (NodeJS + Express)
-MongoDB Database
-Frontend Application (React JS)

### DB Schema
-User(name, email, password, phone, role(USER/ADMIN), currency, createdAt)
-Category(name, type(INCOME/EXPENSE), icon, color, userId, isDefault, createdAt)
-Transaction(title, amount, type(INCOME/EXPENSE), categoryId, paymentMode(CASH/CARD/UPI/BANK), transactionDate, note, receiptImage, userId, createdAt)
-Budget(userId, categoryId, month, year, limitAmount, spentAmount, createdAt)
-Report(userId, period(DAILY/WEEKLY/MONTHLY), totalIncome, totalExpense, savings, generatedAt)

### API Details
### Authentication API's
--Register
--Login
--Profile (View, update)
--Change Password

### Category API's
--Create category
--View categories
--Update category
--Delete category

### Transaction API's
--Create transaction
--View transactions
--View transaction by id
--Update transaction
--Delete transaction

### Budget API's
--Set budget
--View budgets
--Update budget
--Delete budget
--Budget status summary

### Report API's
--Dashboard summary
--Monthly report
--Category-wise expense report
--Income vs expense trend

## Frontend
### Auth section
-login
-Register
-Forgot Password

### Dashboard
-Display total balance, income, expense cards
-Display latest transactions
-Display budget usage progress
-Display charts for expense analysis

### Transactions
-Add transaction
-Edit transaction
-Delete transaction
-Filter/sort/search transactions

### Budget
-Set category budget
-View budget vs actual expense
-Get alert for budget limit

### Profile
-View profile
-Update profile
-Change password
