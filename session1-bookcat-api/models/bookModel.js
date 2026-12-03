const sql = require('mssql');
const dbConfig = require('../dbConfig');

async function getAllBooks(title){
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        let query = 'SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book';

        if (title) {
        query += " WHERE Title LIKE '%' + @title + '%'";
        request.input('title', sql.VarChar(200), title);
        }

        const result = await request.query(query);
        return result.recordset;
    } finally {
        if (connection) {
            try {
                await connection.close();
            }
            catch (closeErr) {
                console.error('Error closing database connection:', closeErr);
            }
        }
    }
}

async function getBookByISBN(isbn) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        let query = 'SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book WHERE ISBN = @isbn';

        request.input('isbn', sql.Char(10), isbn);
        const result = await request.query(query);
        return result.recordset[0] || null;
    } finally {
        if (connection) {
            try {
                await connection.close();
            }
            catch (closeErr) {
                console.error('Error closing database connection:', closeErr);
            }
        }
    }
}

async function addBook(isbn, title, yearPublish, publisherId, bookCat, authorId) {
    let connection;
    let transaction;
    try {
        connection = await sql.connect(dbConfig);
        transaction = new sql.Transaction(connection);
        await transaction.begin();

        const bookRequest = transaction.request();
        bookRequest.input('isbn', sql.Char(10), isbn);
        bookRequest.input('title', sql.VarChar(200), title);
        bookRequest.input('yearPublish', sql.Char(4), yearPublish);
        bookRequest.input('publisherId', sql.SmallInt, publisherId);
        bookRequest.input('bookCat', sql.Char(2), bookCat);
        const bookResult = await bookRequest.query(
        'INSERT INTO Book (ISBN, Title, YearPublish, PublisherID, BookCat) ' +
        'OUTPUT INSERTED.* VALUES (@isbn, @title, @yearPublish, @publisherId, @bookCat)'
        );

        const authorRequest = transaction.request();
        authorRequest.input('isbn', sql.Char(10), isbn);
        authorRequest.input('authorId', sql.SmallInt, authorId);
        await authorRequest.query(
            'INSERT INTO BookAuthor (ISBN, AuthorID) VALUES (@isbn, @authorId)'
        );
        
        await transaction.commit();
        return bookResult.recordset[0];
    } finally {
        if (connection) {
            try {
                await connection.close();
            }
            catch (closeErr) {
                console.error('Error closing database connection:', closeErr);
            }
        }
    }
}

async function updatePublisherByID(publisherId, name) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input('id', publisherId);
        request.input('name', name);
        const result = await request.query(
            'UPDATE Publisher SET Name = @name OUTPUT INSERTED.* WHERE PublisherID = @id'
        );
        return result.recordset[0];
    } finally {
        if (connection) {
            try {
                await connection.close();
            }
            catch (closeErr) {
                console.error('Error closing database connection:', closeErr);
            }
        }
    }
}

async function delPublisherByID(publisherId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input('id', publisherId);
        const result = await request.query('DELETE FROM Publisher WHERE PublisherID = @id');
        return result.rowsAffected[0] > 0; // Return true if a row was deleted
    } finally {
        if (connection) {
            try {
                await connection.close();
            }
            catch (closeErr) {
                console.error('Error closing database connection:', closeErr);
            }
        }
    }
}

module.exports = {
    getAllBooks, getBookByISBN, addBook
};