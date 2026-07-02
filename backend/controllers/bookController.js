import Book from "../models/Book.js";
import cloudinary from "../config/Cloudinary.js";
import fs from "fs";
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
    console.error(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =========================
// CREATE BOOK (UPLOAD PDF + IMAGE)
// =========================
export const uploadBooks = async (req, res) => {
  try {
    console.log("BODY:", req.body);
    console.log("FILES:", req.files);

    const {
      title,
      description,
      category,
      className,
      subject,
      type,
    } = req.body;

    if (!req.files?.file?.[0]) {
      return res.status(400).json({
        success: false,
        message: "PDF file missing",
      });
    }

    const pdfFile = req.files.file[0];
    const imgFile = req.files?.img?.[0];

    // 🔥 Upload PDF to Cloudinary
    const pdfUpload = await cloudinary.uploader.upload(pdfFile.path, {
      resource_type: "raw",
      folder: "flipbook/pdfs",
    });

    // 🔥 Upload Image (optional)
    let imageUrl = "";
    if (imgFile) {
      const imgUpload = await cloudinary.uploader.upload(imgFile.path, {
        folder: "flipbook/images",
      });
      imageUrl = imgUpload.secure_url;
    }

    // ❌ optional cleanup (important on servers)
    fs.unlinkSync(pdfFile.path);
    if (imgFile) fs.unlinkSync(imgFile.path);

    const newBook = new Book({
      title,
      description,
      category,
      className,
      subject,
      type,

      // 🔥 FINAL FIX HERE
      fileUrl: pdfUpload.secure_url,

      img: imageUrl,
    });

    const saved = await newBook.save();

    return res.status(201).json({
      success: true,
      data: saved,
    });

  } catch (err) {
    console.error("UPLOAD ERROR:", err);

    return res.status(500).json({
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

    if (req.files?.img?.[0]) {
      updateData.img = req.files.img[0].path;
    }

    if (req.files?.file?.[0]) {
      updateData.fileUrl = req.files.file[0].path;
    }

    const updated = await Book.findByIdAndUpdate(id, updateData, {
      new: true,
    });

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
    console.error(err);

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
    console.error(err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};