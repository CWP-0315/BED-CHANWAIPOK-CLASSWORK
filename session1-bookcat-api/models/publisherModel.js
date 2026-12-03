const sql = require('mssql');
const dbConfig = require('../dbConfig');

async function getAllPublishers(){
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request().query('SELECT PublisherID, Name FROM Publisher');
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

async function getPublisherById(publisherId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input('id', publisherId);
        const result = await request.query('SELECT PublisherID, Name FROM Publisher WHERE PublisherID = @id');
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

async function addPublisher(id, name) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        request.input('id', id);
        request.input('name', name);
        const result = await request.query(
            'INSERT INTO Publisher (PublisherID, Name) OUTPUT INSERTED.* VALUES (@id, @name)'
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
    getAllPublishers, getPublisherById, addPublisher, updatePublisherByID, delPublisherByID
};