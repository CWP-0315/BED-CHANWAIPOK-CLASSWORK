const model = require('../models/bookCopyModel.js');
const bookModel = require('../models/bookModel.js');
const Joi = require('joi');

const copySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).required()
});

const addCopySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).required(),
  rentalRate: Joi.number().min(2.5).required()
});

async function getBookCopy(req, res) {
  const { isbn, copyNo } = req.params;

  try {
    const bookCopy = await model.getBookCopy(isbn, copyNo);
    if (bookCopy === null) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(200).json(bookCopy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

async function updateBookCopy(req, res) {
  const { isbn, copyNo } = req.params;
  const { rentalRate } = req.body;

  try {
    const updatedBookCopy = await model.updateBookCopy(isbn, copyNo, rentalRate);
    if (updatedBookCopy.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(200).json(updatedBookCopy.recordset[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

async function delBookCopy(req, res) {
  const { isbn, copyNo } = req.params;

  try {
    const isDeleted = await model.delBookCopy(isbn, copyNo);
    if (!isDeleted) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

async function rentCopy(req, res) {
  const {error, value} = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const isbn = value.isbn;
  const copyNo = value.copyNo;

  try {
    const available = await model.checkAvailable(isbn, copyNo);
    if (available === null) return res.status(404).json({ error: 'Not found' });
    if (available === false) return res.status(409).json({ error: 'Copy is already rented' });

    await model.markRented(isbn, copyNo);
    res.status(200).json({ ISBN: isbn, copyNo: copyNo, Status: 'M' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function returnCopy(req, res) {
  const {error, value} = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const isbn = value.isbn;
  const copyNo = value.copyNo;

  try {
    const available = await model.checkAvailable(isbn, copyNo);
    if (available === null) return res.status(404).json({ error: 'Not found' });
    if (available === true) return res.status(409).json({ error: 'Copy is not rented' });

    await model.markReturned(isbn, copyNo);
    res.status(200).json({ ISBN: isbn, copyNo: copyNo, Status: 'D' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

// Fix-it:
// Predict: Status 500 error
/* Explain: 
const copy = await bookCopyModel.addCopy(value.isbn, value.copyNo, value.rentalRate) fails.
This is because book 0000000099 does not exist and the foreign key constraint fails.
There is no 404 check for the book existing.
Since there is no book, there is no book copy of it, thus returning null, and therefore
the code passes the book copy exist check as well.
Thus error is caught at the copy line and runs 500 status.
*/
/* Fix:
The missing two lines are the book check as follows:

const book = await bookModel.getBookByIsbn(value.isbn);
if (book === null) return res.status(404).json({ error: 'Not found' });

They should be placed on top of the book copy exist check since Book is the parent.
*/

async function addBookCopy(req, res) {
  const body = req.body || {};
  const { error, value } = addCopySchema.validate({
    isbn: req.params.isbn,
    copyNo: body.copyNo,
    rentalRate: body.rentalRate
  });
  if (error) return res.status(400).json({ error: error.details[0].message });
  
  try {
    const book = await bookModel.getBookByISBN(value.isbn);
    if (book === null) return res.status(404).json({ error: 'Book not found' });

    const isExist = await model.getBookCopy(value.isbn, value.copyNo);
    if (isExist !== null) return res.status(409).json({ error: 'Copy already exists' });

    const newCopy = await model.addBookCopy(value.isbn, value.copyNo, value.rentalRate);
    res.status(201).json(newCopy);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Database error' });
  }
}


module.exports = {
  copySchema,
  getBookCopy, updateBookCopy, delBookCopy, rentCopy, returnCopy, addBookCopy
};