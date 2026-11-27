
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const dataFile = path.join(__dirname, 'data', 'library.json');

// Read books
function getBooks() {
    return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
}

// Save books
function saveBooks(books) {
    fs.writeFileSync(dataFile, JSON.stringify(books, null, 2));
}

// Get all books
app.get('/api/books', (req, res) => {
    res.json(getBooks());
});

// Add a new book
app.post('/api/books', (req, res) => {
    const { title, author, isbn } = req.body;

    if (!title || !author || !isbn) {
        return res.status(400).json({
            message: 'Please fill in all fields'
        });
    }

    const books = getBooks();

    if (books.some(book => book.isbn === isbn)) {
        return res.status(409).json({
            message: 'This ISBN already exists'
        });
    }

    const newBook = {
        title,
        author,
        isbn,
        status: 'Available',
        issuedTo: ''
    };

    books.push(newBook);
    saveBooks(books);

    res.status(201).json({
        message: 'Book added successfully!',
        book: newBook
    });
});

// Issue a book
app.post('/api/books/:isbn/issue', (req, res) => {
    const isbn = req.params.isbn;
    const { studentName } = req.body;

    if (!studentName || !studentName.trim()) {
        return res.status(400).json({
            message: 'Please enter student name'
        });
    }

    const books = getBooks();

    const book = books.find(book => book.isbn === isbn);

    if (!book) {
        return res.status(404).json({
            message: 'Book not found'
        });
    }

    if (book.status === 'Issued') {
        return res.status(400).json({
            message: 'Book is already issued'
        });
    }

    book.status = 'Issued';
    book.issuedTo = studentName.trim();

    saveBooks(books);

    res.json({
        message: 'Book issued successfully!'
    });
});

// Return a book
app.post('/api/books/:isbn/return', (req, res) => {
    const isbn = req.params.isbn;

    const books = getBooks();

    const book = books.find(book => book.isbn === isbn);

    if (!book) {
        return res.status(404).json({
            message: 'Book not found'
        });
    }

    if (book.status !== 'Issued') {
        return res.status(400).json({
            message: 'This book is not issued'
        });
    }

    book.status = 'Available';
    book.issuedTo = '';

    saveBooks(books);

    res.json({
        message: 'Book returned successfully!'
    });
});

// Delete a book
app.delete('/api/books/:isbn', (req, res) => {
    const isbn = req.params.isbn;

    const books = getBooks();
    const book = books.find(book => book.isbn === isbn);

    if (!book) {
        return res.status(404).json({
            message: 'Book not found'
        });
    }

    if (book.status === 'Issued') {
        return res.status(400).json({
            message: 'Return the book before deleting it'
        });
    }

    const updatedBooks = books.filter(book => book.isbn !== isbn);

    saveBooks(updatedBooks);

    res.json({
        message: 'Book deleted successfully!'
    });
});

// Update a book
app.put('/api/books/:isbn', (req, res) => {
    const isbn = req.params.isbn;
    const { title, author, newIsbn } = req.body;

    const books = getBooks();

    const bookIndex = books.findIndex(book => book.isbn === isbn);

    if (bookIndex === -1) {
        return res.status(404).json({
            message: 'Book not found'
        });
    }

    if (!title || !author || !newIsbn) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    if (books.some((book, index) =>
        index !== bookIndex && book.isbn === newIsbn
    )) {
        return res.status(409).json({
            message: 'ISBN already exists'
        });
    }

    books[bookIndex] = {
        ...books[bookIndex],
        title: title.trim(),
        author: author.trim(),
        isbn: newIsbn.trim()
    };

    saveBooks(books);

    res.json({
        message: 'Book updated successfully!'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
