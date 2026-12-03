const model = require('../models/bookModel.js');

async function getAllBooks(req, res) {
    const { title } = req.query;

    try {
        const books = await model.getAllBooks(title);
        res.status(200).json(books);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    };
}

async function getBookByISBN(req, res) {
    const isbn = req.params.isbn;

    try {
        const book = await model.getBookByISBN(isbn);
        if (book === null) {
            return res.status(404).json({ error: 'Not found' });
        }
        res.status(200).json(book);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    };
}

async function addBook(req, res) {
    const { isbn, title, yearPublish, publisherId, bookCat, authorId } = req.body;

    try {
        const newBook = await model.addBook(isbn, title, yearPublish, publisherId, bookCat, authorId);
        res.status(201).json(newBook);
    } catch (err) {
        console.error(err);
        if (transaction) {
            try {
                await transaction.rollback();
            } catch (rollbackErr) {
                console.error(rollbackErr);
            }
        }
        res.status(500).json({ error: 'Database error' });
    };
}

module.exports = {
    getAllBooks, getBookByISBN, addBook
};