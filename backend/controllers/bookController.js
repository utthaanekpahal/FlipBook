import Book from "../models/Book.js";

// =========================
// GET ALL BOOKS
// =========================
export const getBooks = async (req, res) => {
  try {
    const books = await Book.find();

    res.status(200).json({
      success: true,
      data: books,
    });
  } catch (err) {
    console.error("GET BOOKS ERROR:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =========================
// CREATE BOOK
// PDF + IMAGE
// =========================
export const uploadBooks = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      className,
      subject,
      type,
    } = req.body;

    let pdfUrl = "";
    let imageUrl = "";

    // =========================
    // PDF
    // =========================
    if (req.files?.file?.[0]) {
      const filename = req.files.file[0].filename;

      pdfUrl = `${req.protocol}://${req.get("host")}/uploads/${filename}`;
    }

    // =========================
    // IMAGE
    // =========================
    if (req.files?.img?.[0]) {
      const filename = req.files.img[0].filename;

      imageUrl = `${req.protocol}://${req.get("host")}/uploads/${filename}`;
    }

    console.log("PDF URL:", pdfUrl);
    console.log("IMAGE URL:", imageUrl);

    // =========================
    // CREATE BOOK
    // =========================
    const newBook = new Book({
      title,
      description,
      category,
      className,
      subject,
      type,
      fileUrl: pdfUrl,
      img: imageUrl,
    });

    const saved = await newBook.save();

    res.status(201).json({
      success: true,
      message: "Book uploaded successfully",
      data: saved,
    });

  } catch (err) {
    console.error("UPLOAD BOOK ERROR:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =========================
// UPDATE BOOK
// =========================
export const updateBooks = async (req, res) => {
  try {
    const { id } = req.params;

    const updateData = {
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      className: req.body.className,
      subject: req.body.subject,
      type: req.body.type,
    };

    // =========================
    // UPDATE IMAGE
    // =========================
    if (req.files?.img?.[0]) {
      const filename = req.files.img[0].filename;

      updateData.img =
        `${req.protocol}://${req.get("host")}/uploads/${filename}`;
    }

    // =========================
    // UPDATE PDF
    // =========================
    if (req.files?.file?.[0]) {
      const filename = req.files.file[0].filename;

      updateData.fileUrl =
        `${req.protocol}://${req.get("host")}/uploads/${filename}`;
    }

    const updated = await Book.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
      }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Book updated successfully",
      data: updated,
    });

  } catch (err) {
    console.error("UPDATE BOOK ERROR:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =========================
// DELETE BOOK
// =========================
export const deleteBooks = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Book.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Book not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Book deleted successfully",
    });

  } catch (err) {
    console.error("DELETE BOOK ERROR:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};