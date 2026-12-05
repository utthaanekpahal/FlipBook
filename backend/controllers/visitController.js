
import Visit from "../models/Visit.js";
import s3 from "../config/s3.js";

import {
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";
import { extname } from "path";

const BUCKET_NAME = "flipbook-storage-067510703871-ap-south-1-an";
const VISIT_FOLDER = "flipbook/visits/";

// Generate temporary URL for private S3 images
const getPhotoUrl = async (photo) => {
  if (!photo) return "";

  // Support old photo URLs
  if (photo.startsWith("http://") || photo.startsWith("https://")) {
    return photo;
  }

  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: photo,
  });

  return await getSignedUrl(s3, command, {
    expiresIn: 21600, // 6 hours
  });
};

// Format visit with accessible photo URL
const formatVisit = async (visit) => {
  const data = visit.toObject();

  data.photo = await getPhotoUrl(data.photo);

  return data;
};

// Upload selfie to AWS S3
const uploadVisitPhoto = async (file) => {
  const extension = extname(file.originalname).toLowerCase();
  const key = `${VISIT_FOLDER}${randomUUID()}${extension}`;

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
  });

  await s3.send(command);

  return key;
};

// CREATE NEW VISIT
export const createVisit = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Selfie photo is required",
      });
    }

    const {
      schoolName,
      teacher,
      principal,
      designation,
      phone,
      visitDate,
      outcome,
      notes,
      visitedBy,
      location,
      latitude,
      longitude,
    } = req.body;

    // Upload selfie to S3
    const photoKey = await uploadVisitPhoto(req.file);

    // Save S3 key in MongoDB
    const newVisit = await Visit.create({
      schoolName,
      teacher,
      principal,
      designation,
      phone,
      visitDate,
      outcome,
      notes,
      visitedBy,
      location,
      latitude: latitude ? Number(latitude) : undefined,
      longitude: longitude ? Number(longitude) : undefined,
      photo: photoKey,
    });

    const responseData = await formatVisit(newVisit);

    res.status(201).json({
      success: true,
      message: "Visit added successfully",
      data: responseData,
    });
  } catch (error) {
    console.error("CREATE VISIT ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL VISITS
export const getVisits = async (req, res) => {
  try {
    const visits = await Visit.find().sort({
      createdAt: -1,
    });

    const formattedVisits = await Promise.all(
      visits.map((visit) => formatVisit(visit))
    );

    res.status(200).json({
      success: true,
      count: visits.length,
      data: formattedVisits,
    });
  } catch (error) {
    console.error("GET VISITS ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SINGLE VISIT
export const getVisitById = async (req, res) => {
  try {
    const visit = await Visit.findById(req.params.id);

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit not found",
      });
    }

    const responseData = await formatVisit(visit);

    res.status(200).json({
      success: true,
      data: responseData,
    });
  } catch (error) {
    console.error("GET SINGLE VISIT ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE VISIT
export const updateVisit = async (req, res) => {
  try {
    const updateData = {
      schoolName: req.body.schoolName,
      teacher: req.body.teacher,
      principal: req.body.principal,
      designation: req.body.designation,
      phone: req.body.phone,
      visitDate: req.body.visitDate,
      outcome: req.body.outcome,
      notes: req.body.notes,
      visitedBy: req.body.visitedBy,
      location: req.body.location,
      latitude: req.body.latitude ? Number(req.body.latitude) : undefined,
      longitude: req.body.longitude ? Number(req.body.longitude) : undefined,
    };

    const visit = await Visit.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit not found",
      });
    }

    const responseData = await formatVisit(visit);

    res.status(200).json({
      success: true,
      message: "Visit updated successfully",
      data: responseData,
    });
  } catch (error) {
    console.error("UPDATE VISIT ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE VISIT
export const deleteVisit = async (req, res) => {
  try {
    const visit = await Visit.findByIdAndDelete(req.params.id);

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Visit deleted successfully",
    });
  } catch (error) {
    console.error("DELETE VISIT ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
