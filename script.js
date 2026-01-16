// Library Management System - Main JavaScript File

// Data Storage using LocalStorage
class LibraryStorage {
    constructor() {
        this.initStorage();
    }

    initStorage() {
        if (!localStorage.getItem('books')) {
            localStorage.setItem('books', JSON.stringify([]));
        }
        if (!localStorage.getItem('members')) {
            localStorage.setItem('members', JSON.stringify([]));
        }
        if (!localStorage.getItem('transactions')) {
            localStorage.setItem('transactions', JSON.stringify([]));
        }
    }

    getBooks() {
        return JSON.parse(localStorage.getItem('books') || '[]');
    }

    saveBooks(books) {
        localStorage.setItem('books', JSON.stringify(books));
    }

    getMembers() {
        return JSON.parse(localStorage.getItem('members') || '[]');
    }

    saveMembers(members) {
        localStorage.setItem('members', JSON.stringify(members));
    }

    getTransactions() {
        return JSON.parse(localStorage.getItem('transactions') || '[]');
    }

    saveTransactions(transactions) {
        localStorage.setItem('transactions', JSON.stringify(transactions));
    }
}

// Initialize Storage
const storage = new LibraryStorage();

// Utility Functions
const utils = {
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.add('active');
        setTimeout(() => {
            toast.classList.remove('active');
        }, 3000);
    },

    formatDate(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    },

    getDaysDifference(date1, date2) {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        const diffTime = Math.abs(d2 - d1);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    },

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
};

// Book Management
const bookManager = {
    books: storage.getBooks(),

    addBook(bookData) {
        const book = {
            id: utils.generateId(),
            ...bookData,
            status: 'available',
            createdAt: new Date().toISOString()
        };
        this.books.push(book);
        storage.saveBooks(this.books);
        utils.showToast('Book added successfully!', 'success');
        return book;
    },

    updateBook(id, bookData) {
        const index = this.books.findIndex(b => b.id === id);
        if (index !== -1) {
            this.books[index] = { ...this.books[index], ...bookData };
            storage.saveBooks(this.books);
            utils.showToast('Book updated successfully!', 'success');
            return this.books[index];
        }
        return null;
    },

    deleteBook(id) {
        const index = this.books.findIndex(b => b.id === id);
        if (index !== -1) {
            this.books.splice(index, 1);
            storage.saveBooks(this.books);
            utils.showToast('Book deleted successfully!', 'success');
            return true;
        }
        return false;
    },

    getBookById(id) {
        return this.books.find(b => b.id === id);
    },

    updateBookStatus(id, status) {
        const book = this.getBookById(id);
        if (book) {
            book.status = status;
            storage.saveBooks(this.books);
            return true;
        }
        return false;
    }
};

// Member Management
const memberManager = {
    members: storage.getMembers(),

    addMember(memberData) {
        const member = {
            id: utils.generateId(),
            ...memberData,
            createdAt: new Date().toISOString()
        };
        this.members.push(member);
        storage.saveMembers(this.members);
        utils.showToast('Member added successfully!', 'success');
        return member;
    },

    updateMember(id, memberData) {
        const index = this.members.findIndex(m => m.id === id);
        if (index !== -1) {
            this.members[index] = { ...this.members[index], ...memberData };
            storage.saveMembers(this.members);
            utils.showToast('Member updated successfully!', 'success');
            return this.members[index];
        }
        return null;
    },

    deleteMember(id) {
        const index = this.members.findIndex(m => m.id === id);
        if (index !== -1) {
            this.members.splice(index, 1);
            storage.saveMembers(this.members);
            utils.showToast('Member deleted successfully!', 'success');
            return true;
        }
        return false;
    },

    getMemberById(id) {
        return this.members.find(m => m.id === id);
    },

    getMemberIssuedBooksCount(id) {
        const transactions = transactionManager.getActiveTransactions();
        return transactions.filter(t => t.memberId === id).length;
    }
};

// Transaction Management
const transactionManager = {
    transactions: storage.getTransactions(),

    issueBook(transactionData) {
        const transaction = {
            id: utils.generateId(),
            ...transactionData,
            status: 'issued',
            returnDate: null,
            createdAt: new Date().toISOString()
        };
        this.transactions.push(transaction);
        storage.saveTransactions(this.transactions);
        bookManager.updateBookStatus(transactionData.bookId, 'issued');
        utils.showToast('Book issued successfully!', 'success');
        return transaction;
    },

    returnBook(transactionId) {
        const transaction = this.transactions.find(t => t.id === transactionId);
        if (transaction) {
            transaction.status = 'returned';
            transaction.returnDate = new Date().toISOString();
            bookManager.updateBookStatus(transaction.bookId, 'available');
            storage.saveTransactions(this.transactions);
            utils.showToast('Book returned successfully!', 'success');
            return transaction;
        }
        return null;
    },

    getActiveTransactions() {
        return this.transactions.filter(t => t.status === 'issued');
    },

    getAllTransactions() {
        return this.transactions;
    },

    getOverdueTransactions() {
        const today = new Date().toISOString().split('T')[0];
        return this.transactions.filter(t => 
            t.status === 'issued' && t.dueDate < today
        );
    }
};

// UI Management
const uiManager = {
    currentSection: 'dashboard',

    init() {
        this.setupNavigation();
        this.setupModals();
        this.setupForms();
        this.setupSearch();
        this.setupThemeToggle();
        this.loadDashboard();
        this.setDefaultDates();
    },

    setDefaultDates() {
        const today = new Date().toISOString().split('T')[0];
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 14);
        const dueDateStr = dueDate.toISOString().split('T')[0];
        
        const issueDateInput = document.getElementById('issue-date');
        const dueDateInput = document.getElementById('due-date');
        
        if (issueDateInput) issueDateInput.value = today;
        if (dueDateInput) dueDateInput.value = dueDateStr;
    },

    setupNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.dataset.section;
                this.showSection(section);
                
                navItems.forEach(ni => ni.classList.remove('active'));
                item.classList.add('active');
            });
        });
    },

    showSection(section) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(s => {
            s.classList.remove('active');
        });

        // Show selected section
        const targetSection = document.getElementById(section);
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = section;
            
            // Update page title
            const titles = {
                dashboard: 'Dashboard',
                books: 'Book Management',
                members: 'Member Management',
                transactions: 'Transaction Management',
                reports: 'Reports & Analytics'
            };
            document.getElementById('page-title').textContent = titles[section] || 'Dashboard';
            
            // Load section data
            this.loadSectionData(section);
        }
    },

    loadSectionData(section) {
        switch(section) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'books':
                this.loadBooks();
                break;
            case 'members':
                this.loadMembers();
                break;
            case 'transactions':
                this.loadTransactions();
                break;
            case 'reports':
                this.loadReports();
                break;
        }
    },

    setupModals() {
        const modals = document.querySelectorAll('.modal');
        const closeButtons = document.querySelectorAll('.modal-close');

        closeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                modals.forEach(modal => modal.classList.remove('active'));
                this.resetForms();
            });
        });

        modals.forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                    this.resetForms();
                }
            });
        });

        // Add Book Button
        document.getElementById('add-book-btn')?.addEventListener('click', () => {
            document.getElementById('book-modal-title').textContent = 'Add New Book';
            document.getElementById('book-modal').classList.add('active');
            document.getElementById('book-form').reset();
            document.getElementById('book-id').value = '';
        });

        // Add Member Button
        document.getElementById('add-member-btn')?.addEventListener('click', () => {
            document.getElementById('member-modal-title').textContent = 'Add New Member';
            document.getElementById('member-modal').classList.add('active');
            document.getElementById('member-form').reset();
            document.getElementById('member-id').value = '';
        });

        // Issue Book Button
        document.getElementById('issue-book-btn')?.addEventListener('click', () => {
            this.populateIssueModal();
            document.getElementById('issue-modal').classList.add('active');
        });
    },

    setupForms() {
        // Book Form
        document.getElementById('book-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const bookId = document.getElementById('book-id').value;
            const bookData = {
                title: document.getElementById('book-title').value,
                author: document.getElementById('book-author').value,
                isbn: document.getElementById('book-isbn').value,
                category: document.getElementById('book-category').value,
                pages: parseInt(document.getElementById('book-pages').value) || 0
            };

            if (bookId) {
                bookManager.updateBook(bookId, bookData);
            } else {
                bookManager.addBook(bookData);
            }

            document.getElementById('book-modal').classList.remove('active');
            this.resetForms();
            this.loadBooks();
            this.loadDashboard();
        });

        // Member Form
        document.getElementById('member-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const memberId = document.getElementById('member-id').value;
            const memberData = {
                name: document.getElementById('member-name').value,
                email: document.getElementById('member-email').value,
                phone: document.getElementById('member-phone').value,
                address: document.getElementById('member-address').value
            };

            if (memberId) {
                memberManager.updateMember(memberId, memberData);
            } else {
                memberManager.addMember(memberData);
            }

            document.getElementById('member-modal').classList.remove('active');
            this.resetForms();
            this.loadMembers();
            this.loadDashboard();
        });

        // Issue Form
        document.getElementById('issue-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const transactionData = {
                bookId: document.getElementById('issue-book-select').value,
                memberId: document.getElementById('issue-member-select').value,
                issueDate: document.getElementById('issue-date').value,
                dueDate: document.getElementById('due-date').value
            };

            transactionManager.issueBook(transactionData);
            document.getElementById('issue-modal').classList.remove('active');
            this.resetForms();
            this.loadTransactions();
            this.loadBooks();
            this.loadDashboard();
        });
    },

    setupSearch() {
        // Global Search
        document.getElementById('global-search')?.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            if (query) {
                this.performGlobalSearch(query);
            }
        });

        // Book Search
        document.getElementById('book-search')?.addEventListener('input', (e) => {
            this.filterBooks(e.target.value);
        });

        // Book Filter
        document.getElementById('book-filter')?.addEventListener('change', (e) => {
            this.filterBooks(document.getElementById('book-search').value, e.target.value);
        });

        // Member Search
        document.getElementById('member-search')?.addEventListener('input', (e) => {
            this.filterMembers(e.target.value);
        });

        // Transaction Filter
        document.getElementById('transaction-filter')?.addEventListener('change', (e) => {
            this.filterTransactions(e.target.value);
        });
    },

    setupThemeToggle() {
        const themeToggle = document.getElementById('theme-toggle');
        const currentTheme = localStorage.getItem('theme') || 'light';
        
        if (currentTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            themeToggle.querySelector('i').classList.replace('fa-moon', 'fa-sun');
        }

        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            if (currentTheme === 'dark') {
                document.documentElement.removeAttribute('data-theme');
                themeToggle.querySelector('i').classList.replace('fa-sun', 'fa-moon');
                localStorage.setItem('theme', 'light');
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                themeToggle.querySelector('i').classList.replace('fa-moon', 'fa-sun');
                localStorage.setItem('theme', 'dark');
            }
        });
    },

    populateIssueModal() {
        const bookSelect = document.getElementById('issue-book-select');
        const memberSelect = document.getElementById('issue-member-select');

        // Populate books
        bookSelect.innerHTML = '<option value="">Select Book</option>';
        bookManager.books
            .filter(b => b.status === 'available')
            .forEach(book => {
                const option = document.createElement('option');
                option.value = book.id;
                option.textContent = `${book.title} by ${book.author}`;
                bookSelect.appendChild(option);
            });

        // Populate members
        memberSelect.innerHTML = '<option value="">Select Member</option>';
        memberManager.members.forEach(member => {
            const option = document.createElement('option');
            option.value = member.id;
            option.textContent = `${member.name} (${member.email})`;
            memberSelect.appendChild(option);
        });

        this.setDefaultDates();
    },

    resetForms() {
        document.querySelectorAll('form').forEach(form => form.reset());
        document.querySelectorAll('input[type="hidden"]').forEach(input => input.value = '');
    },

    // Dashboard
    loadDashboard() {
        const books = bookManager.books;
        const members = memberManager.members;
        const transactions = transactionManager.getAllTransactions();
        const activeTransactions = transactionManager.getActiveTransactions();
        const overdueTransactions = transactionManager.getOverdueTransactions();

        document.getElementById('total-books').textContent = books.length;
        document.getElementById('total-members').textContent = members.length;
        document.getElementById('issued-books').textContent = activeTransactions.length;
        document.getElementById('overdue-books').textContent = overdueTransactions.length;

        // Recent Transactions
        this.displayRecentTransactions(transactions.slice(-5).reverse());
        
        // Popular Books
        this.displayPopularBooks();
    },

    displayRecentTransactions(transactions) {
        const container = document.getElementById('recent-transactions');
        if (!container) return;

        if (transactions.length === 0) {
            container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 1rem;">No transactions yet</p>';
            return;
        }

        container.innerHTML = transactions.map(t => {
            const book = bookManager.getBookById(t.bookId);
            const member = memberManager.getMemberById(t.memberId);
            const statusClass = t.status === 'returned' ? 'returned' : 
                               (new Date(t.dueDate) < new Date() && t.status === 'issued') ? 'overdue' : 'issued';
            
            return `
                <div class="transaction-item">
                    <div>
                        <strong>${book?.title || 'Unknown'}</strong>
                        <p style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.25rem;">
                            ${member?.name || 'Unknown'} • ${utils.formatDate(t.issueDate)}
                        </p>
                    </div>
                    <span class="status-badge ${statusClass}">${t.status}</span>
                </div>
            `;
        }).join('');
    },

    displayPopularBooks() {
        const container = document.getElementById('popular-books');
        if (!container) return;

        const transactions = transactionManager.getAllTransactions();
        const bookCounts = {};
        
        transactions.forEach(t => {
            bookCounts[t.bookId] = (bookCounts[t.bookId] || 0) + 1;
        });

        const popular = Object.entries(bookCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([bookId, count]) => ({
                book: bookManager.getBookById(bookId),
                count
            }))
            .filter(item => item.book);

        if (popular.length === 0) {
            container.innerHTML = '<p style="color: var(--text-secondary); text-align: center; padding: 1rem;">No popular books yet</p>';
            return;
        }

        container.innerHTML = popular.map(item => `
            <div class="popular-item">
                <div>
                    <strong>${item.book.title}</strong>
                    <p style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.25rem;">
                        ${item.book.author}
                    </p>
                </div>
                <span style="font-weight: 600; color: var(--primary-color);">${item.count}x</span>
            </div>
        `).join('');
    },

    // Books
    loadBooks() {
        bookManager.books = storage.getBooks();
        this.displayBooks(bookManager.books);
    },

    displayBooks(books) {
        const tbody = document.getElementById('books-table-body');
        if (!tbody) return;

        if (books.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem; color: var(--text-secondary);">No books found. Add your first book!</td></tr>';
            return;
        }

        tbody.innerHTML = books.map(book => `
            <tr>
                <td>${book.id.substring(0, 8)}</td>
                <td><strong>${book.title}</strong></td>
                <td>${book.author}</td>
                <td>${book.isbn}</td>
                <td>${book.category}</td>
                <td><span class="status-badge ${book.status}">${book.status}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-success" onclick="uiManager.editBook('${book.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="uiManager.deleteBook('${book.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    },

    filterBooks(searchQuery = '', statusFilter = 'all') {
        let filtered = bookManager.books;

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(book => 
                book.title.toLowerCase().includes(query) ||
                book.author.toLowerCase().includes(query) ||
                book.isbn.toLowerCase().includes(query) ||
                book.category.toLowerCase().includes(query)
            );
        }

        if (statusFilter !== 'all') {
            filtered = filtered.filter(book => book.status === statusFilter);
        }

        this.displayBooks(filtered);
    },

    editBook(id) {
        const book = bookManager.getBookById(id);
        if (book) {
            document.getElementById('book-modal-title').textContent = 'Edit Book';
            document.getElementById('book-id').value = book.id;
            document.getElementById('book-title').value = book.title;
            document.getElementById('book-author').value = book.author;
            document.getElementById('book-isbn').value = book.isbn;
            document.getElementById('book-category').value = book.category;
            document.getElementById('book-pages').value = book.pages || '';
            document.getElementById('book-modal').classList.add('active');
        }
    },

    deleteBook(id) {
        if (confirm('Are you sure you want to delete this book?')) {
            bookManager.deleteBook(id);
            this.loadBooks();
            this.loadDashboard();
        }
    },

    // Members
    loadMembers() {
        memberManager.members = storage.getMembers();
        this.displayMembers(memberManager.members);
    },

    displayMembers(members) {
        const tbody = document.getElementById('members-table-body');
        if (!tbody) return;

        if (members.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-secondary);">No members found. Add your first member!</td></tr>';
            return;
        }

        tbody.innerHTML = members.map(member => {
            const issuedCount = memberManager.getMemberIssuedBooksCount(member.id);
            return `
                <tr>
                    <td>${member.id.substring(0, 8)}</td>
                    <td><strong>${member.name}</strong></td>
                    <td>${member.email}</td>
                    <td>${member.phone}</td>
                    <td><span class="status-badge ${issuedCount > 0 ? 'issued' : 'available'}">${issuedCount}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn btn-sm btn-success" onclick="uiManager.editMember('${member.id}')">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="uiManager.deleteMember('${member.id}')">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    },

    filterMembers(searchQuery = '') {
        let filtered = memberManager.members;

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(member => 
                member.name.toLowerCase().includes(query) ||
                member.email.toLowerCase().includes(query) ||
                member.phone.toLowerCase().includes(query)
            );
        }

        this.displayMembers(filtered);
    },

    editMember(id) {
        const member = memberManager.getMemberById(id);
        if (member) {
            document.getElementById('member-modal-title').textContent = 'Edit Member';
            document.getElementById('member-id').value = member.id;
            document.getElementById('member-name').value = member.name;
            document.getElementById('member-email').value = member.email;
            document.getElementById('member-phone').value = member.phone;
            document.getElementById('member-address').value = member.address || '';
            document.getElementById('member-modal').classList.add('active');
        }
    },

    deleteMember(id) {
        if (confirm('Are you sure you want to delete this member?')) {
            memberManager.deleteMember(id);
            this.loadMembers();
            this.loadDashboard();
        }
    },

    // Transactions
    loadTransactions() {
        transactionManager.transactions = storage.getTransactions();
        this.displayTransactions(transactionManager.transactions);
    },

    displayTransactions(transactions) {
        const tbody = document.getElementById('transactions-table-body');
        if (!tbody) return;

        if (transactions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem; color: var(--text-secondary);">No transactions found. Issue your first book!</td></tr>';
            return;
        }

        tbody.innerHTML = transactions.map(transaction => {
            const book = bookManager.getBookById(transaction.bookId);
            const member = memberManager.getMemberById(transaction.memberId);
            const isOverdue = new Date(transaction.dueDate) < new Date() && transaction.status === 'issued';
            const statusClass = transaction.status === 'returned' ? 'returned' : 
                              isOverdue ? 'overdue' : 'issued';
            
            return `
                <tr>
                    <td>${transaction.id.substring(0, 8)}</td>
                    <td><strong>${book?.title || 'Unknown'}</strong></td>
                    <td>${member?.name || 'Unknown'}</td>
                    <td>${utils.formatDate(transaction.issueDate)}</td>
                    <td>${utils.formatDate(transaction.dueDate)}</td>
                    <td>${utils.formatDate(transaction.returnDate)}</td>
                    <td><span class="status-badge ${statusClass}">${transaction.status}</span></td>
                    <td>
                        ${transaction.status === 'issued' ? `
                            <button class="btn btn-sm btn-success" onclick="uiManager.returnBook('${transaction.id}')">
                                <i class="fas fa-undo"></i> Return
                            </button>
                        ` : '-'}
                    </td>
                </tr>
            `;
        }).join('');
    },

    filterTransactions(statusFilter = 'all') {
        let filtered = transactionManager.transactions;

        if (statusFilter === 'overdue') {
            const today = new Date().toISOString().split('T')[0];
            filtered = filtered.filter(t => t.status === 'issued' && t.dueDate < today);
        } else if (statusFilter !== 'all') {
            filtered = filtered.filter(t => t.status === statusFilter);
        }

        this.displayTransactions(filtered);
    },

    returnBook(id) {
        transactionManager.returnBook(id);
        this.loadTransactions();
        this.loadBooks();
        this.loadDashboard();
    },

    // Reports
    loadReports() {
        this.displayCategoryChart();
        this.displayMonthlyChart();
    },

    displayCategoryChart() {
        const container = document.getElementById('category-chart');
        if (!container) return;

        const books = bookManager.books;
        const categoryCounts = {};
        
        books.forEach(book => {
            categoryCounts[book.category] = (categoryCounts[book.category] || 0) + 1;
        });

        if (Object.keys(categoryCounts).length === 0) {
            container.innerHTML = '<p>No data available</p>';
            return;
        }

        const maxCount = Math.max(...Object.values(categoryCounts));
        container.innerHTML = Object.entries(categoryCounts)
            .map(([category, count]) => {
                const percentage = (count / maxCount) * 100;
                return `
                    <div style="margin-bottom: 1rem;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                            <span>${category}</span>
                            <strong>${count}</strong>
                        </div>
                        <div style="height: 8px; background: var(--bg-color); border-radius: 4px; overflow: hidden;">
                            <div style="height: 100%; width: ${percentage}%; background: linear-gradient(90deg, var(--primary-color), var(--secondary-color)); transition: width 0.3s ease;"></div>
                        </div>
                    </div>
                `;
            }).join('');
    },

    displayMonthlyChart() {
        const container = document.getElementById('monthly-chart');
        if (!container) return;

        const transactions = transactionManager.transactions;
        const monthlyCounts = {};
        
        transactions.forEach(t => {
            const month = new Date(t.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
            monthlyCounts[month] = (monthlyCounts[month] || 0) + 1;
        });

        if (Object.keys(monthlyCounts).length === 0) {
            container.innerHTML = '<p>No data available</p>';
            return;
        }

        const maxCount = Math.max(...Object.values(monthlyCounts));
        container.innerHTML = Object.entries(monthlyCounts)
            .sort((a, b) => new Date(a[0]) - new Date(b[0]))
            .map(([month, count]) => {
                const percentage = (count / maxCount) * 100;
                return `
                    <div style="margin-bottom: 1rem;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                            <span>${month}</span>
                            <strong>${count}</strong>
                        </div>
                        <div style="height: 8px; background: var(--bg-color); border-radius: 4px; overflow: hidden;">
                            <div style="height: 100%; width: ${percentage}%; background: linear-gradient(90deg, var(--success-color), var(--warning-color)); transition: width 0.3s ease;"></div>
                        </div>
                    </div>
                `;
            }).join('');
    },

    // Global Search
    performGlobalSearch(query) {
        const results = [];
        
        // Search books
        bookManager.books.forEach(book => {
            if (book.title.toLowerCase().includes(query) || 
                book.author.toLowerCase().includes(query)) {
                results.push({ type: 'book', data: book });
            }
        });

        // Search members
        memberManager.members.forEach(member => {
            if (member.name.toLowerCase().includes(query) || 
                member.email.toLowerCase().includes(query)) {
                results.push({ type: 'member', data: member });
            }
        });

        // Navigate to appropriate section and highlight results
        if (results.length > 0) {
            const firstResult = results[0];
            if (firstResult.type === 'book') {
                this.showSection('books');
                setTimeout(() => {
                    document.getElementById('book-search').value = query;
                    this.filterBooks(query);
                }, 100);
            } else {
                this.showSection('members');
                setTimeout(() => {
                    document.getElementById('member-search').value = query;
                    this.filterMembers(query);
                }, 100);
            }
        }
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    uiManager.init();
    
    // Load initial theme
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        const themeToggle = document.getElementById('theme-toggle');
        if (themeToggle) {
            themeToggle.querySelector('i').classList.replace('fa-moon', 'fa-sun');
        }
    }
});
