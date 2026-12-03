const sql = require('mssql');
const dbConfig = require('../dbConfig');

async function getAllAuthors(){
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request().query('SELECT AuthorID, Name FROM Author');
        return result.recordset;
    } finally {
        if (connection) await connection.close();
    }
}

async function getAuthorById(authorId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input('id', authorId);
        const result = await request.query('SELECT AuthorID, Name FROM Author WHERE AuthorID = @id');
        return result.recordset[0] || null;
    } finally {
        if (connection) await connection.close();
    }
}

async function addAuthor(id, name) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input('id', id);
        request.input('name', name);
        const result = await request.query(
            'INSERT INTO Author (AuthorID, Name) OUTPUT INSERTED.* VALUES (@id, @name)'
        );
        return result.recordset[0];
    } finally {
        if (connection) await connection.close();
    }
}

async function updateAuthorByID(authorId, name) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input('id', authorId);
        request.input('name', name);
        const result = await request.query(
            'UPDATE Author SET Name = @name OUTPUT INSERTED.* WHERE AuthorID = @id'
        );
        return result;
    } finally {
        if (connection) await connection.close();
    }
}
async function delAuthorByID(authorId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input('id', authorId);
        const result = await request.query('DELETE FROM Author WHERE AuthorID = @id');
        return result.rowsAffected[0] > 0; // Return true if a row was deleted
    } finally {
        if (connection) await connection.close();
    }
}

module.exports = {
    getAllAuthors, getAuthorById, addAuthor, updateAuthorByID, delAuthorByID
};