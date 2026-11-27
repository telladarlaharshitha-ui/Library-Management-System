
// Load all books
async function loadBooks() {
    try {
        const response = await fetch('/api/books');
        console.log('Books response:', await response.clone().text());
        const books = await response.json();
        console.log('Books loaded:', books);

        const searchInput = document.getElementById('search');
        const search = searchInput ?
        searchInput.value.toLowerCase() : '';
        const bookList = document.getElementById('bookList');
        if (!bookList) {
            console.error("Book list element not found!");
            return;
            
        }

        bookList.innerHTML = '';

        const filteredBooks = books.filter(book =>
            book.title.toLowerCase().includes(search) ||
            book.author.toLowerCase().includes(search) ||
            book.isbn.toLowerCase().includes(search)
        );

        filteredBooks.forEach(book => {
            const row = document.createElement('tr');

            // Book details
            [book.title, book.author, book.isbn,
             book.status || 'Available',
             book.issuedTo || '-'].forEach(value => {
                const cell = document.createElement('td');
                cell.textContent = value;
                row.appendChild(cell);
            });

            const actionCell = document.createElement('td');

            // Issue button
            if (book.status !== 'Issued') {
                const issueButton = document.createElement('button');
                issueButton.textContent = 'Issue';
                issueButton.style.background = 'blue';
                issueButton.onclick = () => issueBook(book.isbn);
                actionCell.appendChild(issueButton);
            }

            // Return button
            if (book.status === 'Issued') {
                const returnButton = document.createElement('button');
                returnButton.textContent = 'Return';
                returnButton.style.background = 'orange';
                returnButton.onclick = () => returnBook(book.isbn);
                actionCell.appendChild(returnButton);
            }

            // Edit button
            const editButton = document.createElement('button');
            editButton.textContent = 'Edit';
            editButton.style.background = 'green';
            editButton.style.marginLeft = '8px';
            editButton.onclick = () => editBook(book);
            actionCell.appendChild(editButton);

            // Delete button
            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Delete';
            deleteButton.style.background = 'red';
            deleteButton.style.marginLeft = '8px';
            deleteButton.onclick = () => deleteBook(book.isbn);
            actionCell.appendChild(deleteButton);

            row.appendChild(actionCell);
            bookList.appendChild(row);
        });

    } catch (error) {
        console.error('Error loading books:', error);
    }
}

// Add a new book
async function addBook() {
    const title = document.getElementById('title').value.trim();
    const author = document.getElementById('author').value.trim();
    const isbn = document.getElementById('isbn').value.trim();

    if (!title || !author || !isbn) {
        alert('Please fill in all fields!');
        return;
    }

    try {
        const response = await fetch('/api/books', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, author, isbn })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message);
            return;
        }

        alert('Book added successfully!');

        document.getElementById('title').value = '';
        document.getElementById('author').value = '';
        document.getElementById('isbn').value = '';

        loadBooks();

    } catch (error) {
        alert('Something went wrong!');
        console.error(error);
    }
}

// Issue a book
async function issueBook(isbn) {
    const studentName = prompt('Enter student name:');

    if (!studentName || !studentName.trim()) {
        return;
    }

    try {
        const response = await fetch(
            `/api/books/${encodeURIComponent(isbn)}/issue`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ studentName: studentName.trim() })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.message);
            return;
        }

        alert('Book issued successfully!');
        loadBooks();

    } catch (error) {
        alert('Error issuing book!');
        console.error(error);
    }
}

// Return a book
async function returnBook(isbn) {
    if (!confirm('Are you sure you want to return this book?')) {
        return;
    }

    try {
        const response = await fetch(
            `/api/books/${encodeURIComponent(isbn)}/return`,
            { method: 'POST' }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.message);
            return;
        }

        alert('Book returned successfully!');
        loadBooks();

    } catch (error) {
        alert('Error returning book!');
        console.error(error);
    }
}

// Delete a book
async function deleteBook(isbn) {
    if (!confirm('Are you sure you want to delete this book?')) {
        return;
    }

    try {
        const response = await fetch(
            `/api/books/${encodeURIComponent(isbn)}`,
            { method: 'DELETE' }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.message);
            return;
        }

        alert('Book deleted successfully!');
        loadBooks();

    } catch (error) {
        alert('Error deleting book!');
        console.error(error);
    }
}

// Edit a book
async function editBook(book) {
    const title = prompt('Enter new book title:', book.title);
    if (title === null) return;

    const author = prompt('Enter new author:', book.author);
    if (author === null) return;

    const newIsbn = prompt('Enter new ISBN:', book.isbn);
    if (newIsbn === null) return;

    if (!title.trim() || !author.trim() || !newIsbn.trim()) {
        alert('Please fill in all fields!');
        return;
    }

    try {
        const response = await fetch(
            `/api/books/${encodeURIComponent(book.isbn)}`,
            {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: title.trim(),
                    author: author.trim(),
                    newIsbn: newIsbn.trim()
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.message);
            return;
        }

        alert('Book updated successfully!');
        loadBooks();

    } catch (error) {
        alert('Error updating book!');
        console.error(error);
    }
}

// Display books when page opens
document.addEventListener('DOMContentLoaded', loadBooks);