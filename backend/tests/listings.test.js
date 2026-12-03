
const request = require("supertest");
const mongoose = require("mongoose");

jest.mock("../models/Listing");

const Listing = require("../models/Listing");
const express = require("express");
const listingsRouter = require("../routes/listings");

const app = express();
app.use(express.json());
app.use("/api/listings", listingsRouter);

const validId = new mongoose.Types.ObjectId().toString();

const sampleListing = {
  _id: validId,
  title: "Two-bedroom apartment",
  area: "Nairobi",
  price: "Ksh 25,000 / mo",
  bedrooms: 2,
  photo: "",
  description: "A spacious apartment",
  contact: "0712345678",
  author: "Community Member",
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("Listings API", () => {
  test("GET /api/listings returns all listings", async () => {
    Listing.find.mockReturnValue({
      sort: jest.fn().mockResolvedValue([sampleListing]),
    });

    const response = await request(app).get("/api/listings");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.count).toBe(1);
    expect(response.body.data[0].title).toBe(sampleListing.title);
  });

  test("GET /api/listings/:id returns one listing", async () => {
    Listing.findById.mockResolvedValue(sampleListing);

    const response = await request(app).get(`/api/listings/${validId}`);

    expect(response.status).toBe(200);
    expect(response.body.data.title).toBe(sampleListing.title);
  });

  test("GET /api/listings/:id rejects an invalid ID", async () => {
    const response = await request(app).get("/api/listings/invalid-id");

    expect(response.status).toBe(400);
  });

  test("POST /api/listings creates a listing", async () => {
    Listing.create.mockResolvedValue(sampleListing);

    const response = await request(app)
      .post("/api/listings")
      .send(sampleListing);

    expect(response.status).toBe(201);
    expect(response.body.data.title).toBe(sampleListing.title);
    expect(Listing.create).toHaveBeenCalled();
  });

  test("POST /api/listings rejects incomplete data", async () => {
    const response = await request(app)
      .post("/api/listings")
      .send({ title: "Apartment" });

    expect(response.status).toBe(400);
    expect(Listing.create).not.toHaveBeenCalled();
  });

  test("PUT /api/listings/:id updates a listing", async () => {
    Listing.findByIdAndUpdate.mockResolvedValue({
      ...sampleListing,
      price: "Ksh 30,000 / mo",
    });

    const response = await request(app)
      .put(`/api/listings/${validId}`)
      .send({ price: "Ksh 30,000 / mo" });

    expect(response.status).toBe(200);
    expect(response.body.data.price).toBe("Ksh 30,000 / mo");
  });

  test("DELETE /api/listings/:id deletes a listing", async () => {
    Listing.findByIdAndDelete.mockResolvedValue(sampleListing);

    const response = await request(app).delete(
      `/api/listings/${validId}`
    );

    expect(response.status).toBe(200);
    expect(response.body.data.title).toBe(sampleListing.title);
  });

  test("returns 404 when a listing does not exist", async () => {
    Listing.findById.mockResolvedValue(null);

    const response = await request(app).get(`/api/listings/${validId}`);

    expect(response.status).toBe(404);
  });
});
