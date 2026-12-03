
const express = require("express");
const mongoose = require("mongoose");
const Listing = require("../models/Listing");

const router = express.Router();

// GET all listings
router.get("/", async (req, res) => {
  try {
    const listings = await Listing.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: listings.length,
      data: listings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch listings",
    });
  }
});

// GET one listing
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID",
      });
    }

    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    res.status(200).json({
      success: true,
      data: listing,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch listing",
    });
  }
});

// CREATE a listing
router.post("/", async (req, res) => {
  try {
    const {
      title,
      area,
      price,
      bedrooms,
      photo,
      description,
      contact,
      author,
    } = req.body;

    if (
      !title?.trim() ||
      !area?.trim() ||
      price === undefined ||
      price === null ||
      String(price).trim() === "" ||
      bedrooms === undefined ||
      bedrooms === null ||
      !description?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Title, area, price, bedrooms and description are required",
      });
    }

    const listing = await Listing.create({
      title,
      area,
      price: String(price),
      bedrooms,
      photo,
      description,
      contact,
      author,
    });

    res.status(201).json({
      success: true,
      message: "Listing created successfully",
      data: listing,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create listing",
    });
  }
});

// UPDATE a listing
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID",
      });
    }

    const allowedFields = [
      "title",
      "area",
      "price",
      "bedrooms",
      "photo",
      "description",
      "contact",
      "author",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] =
          field === "price" ? String(req.body[field]) : req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    const listing = await Listing.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Listing updated successfully",
      data: listing,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update listing",
    });
  }
});

// DELETE a listing
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing ID",
      });
    }

    const listing = await Listing.findByIdAndDelete(req.params.id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Listing deleted successfully",
      data: listing,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete listing",
    });
  }
});

module.exports = router;
