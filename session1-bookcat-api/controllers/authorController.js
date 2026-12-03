const model = require('../models/authorModel.js');

async function getAllAuthors(req, res) {
    try {
        const authors = await model.getAllAuthors();
        res.status(200).json(authors);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    };
}

async function getAuthorById(req, res) {
    const authorId = parseInt(req.params.id);
    if (isNaN(authorId)) {
        return res.status(400).json({ error: 'Invalid author id' });
    }

    try {
        const author = await model.getAuthorById(authorId);
        if (author === null) {
            return res.status(404).json({ error: 'Not found' });
        }
        res.status(200).json(author);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    };
}

async function addAuthor(req, res) {
    const { id, name } = req.body;

    try {
        const newAuthor = await model.addAuthor(id, name);
        res.status(201).json(newAuthor);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    };
}

async function updateAuthorByID(req, res) {
    const authorId = parseInt(req.params.id);
    const { name } = req.body;

    if (isNaN(authorId)) {
        return res.status(400).json({ error: 'Invalid author id' });
    }

    try {
        const updatedAuthor = await model.updateAuthorByID(authorId, name);
        if (updatedAuthor.rowsAffected[0] === 0) {
            return res.status(404).json({ error: 'Not found' });
        }
        res.status(200).json(updatedAuthor.recordset[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    };
}

async function delAuthorByID(req, res) {
    const authorId = parseInt(req.params.id);
    if (isNaN(authorId)) {
        return res.status(400).json({ error: 'Invalid author id' });
    }

    try {
        const isDeleted = await model.delAuthorByID(authorId);
        if (!isDeleted) {
            return res.status(404).json({ error: 'Not found' });
        }
        res.status(204).send();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    }
}

module.exports = {
    getAllAuthors, getAuthorById, addAuthor, updateAuthorByID, delAuthorByID
};