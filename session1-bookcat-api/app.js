const express = require('express');

const app = express();
app.use(express.json());

const mainController = require('./controllers/mainController.js');
const categoryController = require('./controllers/categoryController.js');
const aboutController = require('./controllers/aboutController.js');
const authorController = require('./controllers/authorController.js');
const publisherController = require('./controllers/publisherController.js');
const bookController = require('./controllers/bookController.js');
const bookCopyController = require('./controllers/bookCopyController.js');

app.get('/', mainController.main);

app.get('/categories', categoryController.category);

app.get('/about', aboutController.about);

/* Lab #1-5: Bookcat API Author Route */
// GET all authors
app.get('/authors', authorController.getAllAuthors);
// GET one author
app.get('/authors/:id', authorController.getAuthorById);
// POST a new author
app.post('/authors', authorController.addAuthor);
// PUT: change an author's name
app.put('/authors/:id', authorController.updateAuthorByID);
// DELETE an author
app.delete('/authors/:id', authorController.delAuthorByID);

/* Session 2: Bookcat API Publisher Route */
// GET all publishers
app.get('/publishers', publisherController.getAllPublishers);
// GET one publisher
app.get('/publishers/:id', publisherController.getPublisherById);
// POST a new publisher
app.post('/publishers', publisherController.addPublisher);
// PUT: change a publisher's name
app.put('/publishers/:id', publisherController.updatePublisherByID);
// DELETE a publisher
app.delete('/publishers/:id', publisherController.delPublisherByID);

/* Lab #6-10: Bookcat API Book Routes */
// GET all books
app.get('/books', bookController.getAllBooks);
// GET one book by ISBN
app.get('/books/:isbn', bookController.getBookByISBN);
// POST a new book and its author, in one transaction
app.post('/books', bookController.addBook);
// GET one copy of a book
app.get('/books/:isbn/copies/:copyNo', bookCopyController.getBookCopy);
// PUT: change one copy's rental rate
app.put('/books/:isbn/copies/:copyNo', bookCopyController.updateBookCopy);
// DELETE one copy of a book
app.delete('/books/:isbn/copies/:copyNo', bookCopyController.delBookCopy);
// Rent a book copy
app.put('/books/:isbn/copies/:copyNo/rent', bookCopyController.rentCopy);
// Return a book copy
app.put('/books/:isbn/copies/:copyNo/return', bookCopyController.returnCopy);

/* Lab #11: Add a Book Copy Route */
// POST a new book copy
app.post('/books/:isbn/copies', bookCopyController.addBookCopy);

app.listen(3000, () => {
console.log('Listening on port 3000');
});