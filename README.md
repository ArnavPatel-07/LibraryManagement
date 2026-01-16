# Library Management System

A modern, full-featured Library Management System built with vanilla JavaScript, HTML, and CSS. This application provides a complete solution for managing books, members, and transactions in a library.

## Features

### 📚 Book Management
- Add, edit, and delete books
- Track book status (Available/Issued)
- Search and filter books by title, author, ISBN, or category
- View book details including ISBN, category, and page count

### 👥 Member Management
- Add, edit, and delete members
- Track member information (name, email, phone, address)
- View number of books issued to each member
- Search members by name, email, or phone

### 📖 Transaction Management
- Issue books to members
- Return books
- Track issue dates and due dates
- Identify overdue books
- View transaction history

### 📊 Dashboard & Analytics
- Real-time statistics (Total Books, Members, Issued Books, Overdue Books)
- Recent transactions overview
- Popular books tracking
- Category-wise book distribution
- Monthly transaction reports

### 🎨 Modern UI/UX
- Beautiful, responsive design
- Dark mode support
- Smooth animations and transitions
- Mobile-friendly interface
- Intuitive navigation

## Getting Started

### Installation

1. Clone or download this repository
2. Open `index.html` in a modern web browser
3. No additional setup or dependencies required!

### Usage

1. **Adding Books**: Click on "Books" in the sidebar, then click "Add New Book" button
2. **Adding Members**: Click on "Members" in the sidebar, then click "Add New Member" button
3. **Issuing Books**: Click on "Transactions" in the sidebar, then click "Issue Book" button
4. **Returning Books**: Go to Transactions section and click "Return" button on any issued book
5. **Search**: Use the search box in the header for global search, or use section-specific search boxes
6. **Dark Mode**: Click the moon/sun icon in the header to toggle dark mode

## Data Storage

All data is stored locally in your browser using LocalStorage. This means:
- Your data persists between sessions
- No server or database required
- Data is stored locally on your device

## Browser Compatibility

This application works on all modern browsers:
- Chrome (recommended)
- Firefox
- Safari
- Edge

## File Structure

```
library-management-system/
│
├── index.html      # Main HTML structure
├── styles.css      # All styling and responsive design
├── script.js       # Application logic and functionality
└── README.md       # This file
```

## Key Features Explained

### Book Status
- **Available**: Book is available for issue
- **Issued**: Book is currently issued to a member

### Transaction Status
- **Issued**: Book is currently issued
- **Returned**: Book has been returned
- **Overdue**: Book is past its due date

### Categories
Books can be categorized as:
- Fiction
- Non-Fiction
- Science
- History
- Biography
- Technology
- Literature
- Other

## Tips

- Use the search functionality to quickly find books or members
- Filter books by status to see only available or issued books
- Check the dashboard regularly for important statistics
- The system automatically calculates overdue books based on due dates
- Dark mode preference is saved automatically

## Future Enhancements

Potential features that could be added:
- Export data to CSV/Excel
- Print reports
- Email notifications for overdue books
- Book reservations
- Fine calculation for overdue books
- Multi-user support with authentication

## License

This project is open source and available for personal and commercial use.

## Support

For issues or questions, please refer to the code comments or modify the application as needed.

Enjoy managing your library! 📚✨
