const model = require('../models/publisherModel.js');

async function getAllPublishers(req, res) {
    try {
        const publishers = await model.getAllPublishers();
        res.status(200).json(publishers);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    };
}

async function getPublisherById(req, res) {
    const publisherId = parseInt(req.params.id);
    if (isNaN(publisherId)) {
        return res.status(400).json({ error: 'Invalid publisher id' });
    }

    try {
        const publisher = await model.getPublisherById(publisherId);
        if (publisher === null) {
            return res.status(404).json({ error: 'Not found' });
        }
        res.status(200).json(publisher);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    };
}

async function addPublisher(req, res) {
    const { id, name } = req.body;

    try {
        const newPublisher = await model.addPublisher(id, name);
        res.status(201).json(newPublisher);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    };
}

async function updatePublisherByID(req, res) {
    const publisherId = parseInt(req.params.id);
    const { name } = req.body;

    if (isNaN(publisherId)) {
        return res.status(400).json({ error: 'Invalid publisher id' });
    }

    try {
        const updatedPublisher = await model.updatePublisherByID(publisherId, name);
        if (!updatedPublisher) {
            return res.status(404).json({ error: 'Not found' });
        }
        res.status(200).json(updatedPublisher);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Database error' });
    };
}

async function delPublisherByID(req, res) {
    const publisherId = parseInt(req.params.id);
    if (isNaN(publisherId)) {
        return res.status(400).json({ error: 'Invalid publisher id' });
    }

    try {
        const isDeleted = await model.delPublisherByID(publisherId);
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
    getAllPublishers, getPublisherById, addPublisher, updatePublisherByID, delPublisherByID
};