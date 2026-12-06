
const request = require("supertest");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");

jest.mock("../models/Listing");
jest.mock("../models/User");

const Listing = require("../models/Listing");
const User = require("../models/User");
const express = require("express");
const listingsRouter = require("../routes/listings");

const app = express();
app.use(express.json());
app.use("/api/listings", listingsRouter);

const validId = new mongoose.Types.ObjectId().toString();
const landlordId = new mongoose.Types.ObjectId().toString();
const tenantId = new mongoose.Types.ObjectId().toString();
const testSecret = "test-secret-with-at-least-32-characters";
const landlord = {
  _id: landlordId,
  name: "Amina Wanjiku",
  email: "amina@example.com",
  role: "landlord",
};
const tenant = {
  _id: tenantId,
  name: "David Otieno",
  email: "david@example.com",
  role: "tenant",
};

function authHeader(userId) {
  return `Bearer ${jwt.sign({ id: userId }, testSecret)}`;
}

const sampleListing = {
  _id: validId,
  title: "Two-bedroom apartment",
  area: "Nairobi",
  price: "Ksh 25,000 / mo",
  bedrooms: 2,
  photo: "",
  description: "A spacious apartment",
  contact: "0712345678",
  author: landlord.name,
  ownerId: landlordId,
};

const originalJwtSecret = process.env.JWT_SECRET;

beforeAll(() => {
  process.env.JWT_SECRET = testSecret;
});

beforeEach(() => {
  jest.clearAllMocks();
  User.findById.mockImplementation((id) => ({
    select: jest.fn().mockResolvedValue(id === landlordId ? landlord : tenant),
  }));
});

afterAll(() => {
  if (originalJwtSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = originalJwtSecret;
  }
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
      .set("Authorization", authHeader(landlordId))
      .send({ ...sampleListing, author: "Forged author" });

    expect(response.status).toBe(201);
    expect(response.body.data.title).toBe(sampleListing.title);
    expect(Listing.create).toHaveBeenCalledWith(
      expect.objectContaining({
        author: landlord.name,
        ownerId: landlordId,
      })
    );
  });

  test("POST /api/listings requires authentication", async () => {
    const response = await request(app).post("/api/listings").send(sampleListing);

    expect(response.status).toBe(401);
    expect(Listing.create).not.toHaveBeenCalled();
  });

  test("POST /api/listings is restricted to landlords", async () => {
    const response = await request(app)
      .post("/api/listings")
      .set("Authorization", authHeader(tenantId))
      .send(sampleListing);

    expect(response.status).toBe(403);
    expect(Listing.create).not.toHaveBeenCalled();
  });

  test("POST /api/listings rejects incomplete data", async () => {
    const response = await request(app)
      .post("/api/listings")
      .set("Authorization", authHeader(landlordId))
      .send({ title: "Apartment" });

    expect(response.status).toBe(400);
    expect(Listing.create).not.toHaveBeenCalled();
  });

  test("PUT /api/listings/:id updates a listing", async () => {
    Listing.findByIdAndUpdate.mockResolvedValue({
      ...sampleListing,
      price: "Ksh 30,000 / mo",
    });
    Listing.findById.mockResolvedValue(sampleListing);

    const response = await request(app)
      .put(`/api/listings/${validId}`)
      .set("Authorization", authHeader(landlordId))
      .send({ price: "Ksh 30,000 / mo" });

    expect(response.status).toBe(200);
    expect(response.body.data.price).toBe("Ksh 30,000 / mo");
  });

  test("DELETE /api/listings/:id deletes a listing", async () => {
    Listing.findById.mockResolvedValue(sampleListing);
    Listing.findByIdAndDelete.mockResolvedValue(sampleListing);

    const response = await request(app).delete(
      `/api/listings/${validId}`
    ).set("Authorization", authHeader(landlordId));

    expect(response.status).toBe(200);
    expect(response.body.data.title).toBe(sampleListing.title);
  });

  test("PUT /api/listings/:id rejects a non-owner", async () => {
    Listing.findById.mockResolvedValue(sampleListing);

    const response = await request(app)
      .put(`/api/listings/${validId}`)
      .set("Authorization", authHeader(tenantId))
      .send({ price: "Ksh 30,000 / mo" });

    expect(response.status).toBe(403);
    expect(Listing.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  test("DELETE /api/listings/:id rejects a non-owner", async () => {
    Listing.findById.mockResolvedValue(sampleListing);

    const response = await request(app)
      .delete(`/api/listings/${validId}`)
      .set("Authorization", authHeader(tenantId));

    expect(response.status).toBe(403);
    expect(Listing.findByIdAndDelete).not.toHaveBeenCalled();
  });

  test("returns 404 when a listing does not exist", async () => {
    Listing.findById.mockResolvedValue(null);

    const response = await request(app).get(`/api/listings/${validId}`);

    expect(response.status).toBe(404);
  });
});
