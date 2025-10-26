// src/routes/games.js
const express = require("express");
const router = express.Router();
const { connect } = require("../db/mongo");

/**
 * View A (Landing): /games
 * Query params:
 *   q           - text (partial, case-insensitive) on name + genre
 *   sort        - name | -rating | rating | -release | release
 *   page        - 1-based page number
 *   limit       - page size (1..50, default 12)
 *   geoMode     - none | within | near
 *   lat,lng     - numbers (Decimal)  e.g., 47.6061, -122.3328
 *   radiusKm    - number in KM
 *
 * Geo behavior:
 *   - near   => uses $near; auto-sorted by distance, returns closest first
 *   - within => uses $geoWithin (circle via $centerSphere), allows sortSpec
 *   - none   => text/sort only
 */
router.get("/", async (req, res) => {
  try {
    // ------------ read & normalize query ------------
    const q = (req.query.q || "").trim();
    const sort = String(req.query.sort || "name");
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 12)));
    const skip = (page - 1) * limit;

    const geoMode = (req.query.geoMode || "none").toLowerCase(); // none | within | near
    const lat = req.query.lat !== undefined ? Number(req.query.lat) : null;
    const lng = req.query.lng !== undefined ? Number(req.query.lng) : null;
    const radiusKm =
      req.query.radiusKm !== undefined ? Number(req.query.radiusKm) : null;

    const hasGeo =
      Number.isFinite(lat) && Number.isFinite(lng) && Number.isFinite(radiusKm);

    const { db } = await connect();
    const col = db.collection("games");

    // ------------ text filter (your schema: name + genre) ------------
    const textFilter = {};
    if (q) {
      const rx = new RegExp(q, "i");
      textFilter.$or = [{ name: rx }, { genre: rx }];
    }

    // ------------ sort spec (strings OK for now) ------------
    // NOTE: when using $near, MongoDB auto-sorts by distance; don't apply sortSpec then.
    let sortSpec = {};
    if (sort === "-rating") sortSpec.rating = -1;
    else if (sort === "rating") sortSpec.rating = 1;
    else if (sort === "-release") sortSpec.release = -1;
    else if (sort === "release") sortSpec.release = 1;
    else sortSpec.name = 1;

    // ------------ projection (fields you actually have) ------------
    const projectFields = {
      appid: 1,
      name: 1,
      icon: 1, // "img_413150.jpg" or "images/img_413150.jpg"
      price: 1, // "₹ 479"
      rating: 1, // "97.67%"
      release: 1, // "Feb 2016"
      genre: 1,
      positive: 1,
      negative: 1,
      "review_meta.reviews_count": 1,
      "review_meta.last_review_at": 1,
    };

    // ------------ data fetch ------------
    let raw = [];
    let total = 0;
    let pages = 1;

    if (geoMode === "near" && hasGeo) {
      // Use $near (query operator). Requires 2dsphere index on publisher.location.location
      const filter = {
        ...textFilter,
        "publisher.location.location": {
          $near: {
            $geometry: { type: "Point", coordinates: [lng, lat] }, // [lng, lat]
            $maxDistance: radiusKm * 1000, // meters
          },
        },
      };

      const cursor = col.find(filter).project(projectFields).skip(skip).limit(limit);
      raw = await cursor.toArray();
      total = await col.countDocuments(filter);
      pages = Math.max(1, Math.ceil(total / limit));
    } else {
      // none / within
      const filter = { ...textFilter };

      if (geoMode === "within" && hasGeo) {
        // circle in radians
        filter["publisher.location.location"] = {
          $geoWithin: {
            $centerSphere: [[lng, lat], radiusKm / 6378.1],
          },
        };
      }

      const cursor = col
        .find(filter)
        .project(projectFields)
        .sort(sortSpec)
        .skip(skip)
        .limit(limit);

      raw = await cursor.toArray();
      total = await col.countDocuments(filter);
      pages = Math.max(1, Math.ceil(total / limit));
    }

    // ------------ helpers for display ------------
    const toRating = (g) => {
      if (typeof g.rating === "string" && g.rating.trim()) {
        const n = Number(g.rating.replace("%", "").trim());
        if (!Number.isNaN(n)) return n;
      }
      if (typeof g.positive === "number" && typeof g.negative === "number") {
        const tot = g.positive + g.negative;
        if (tot > 0) return Math.round((g.positive / tot) * 100);
      }
      return null;
    };

    const toPrice = (g) =>
      typeof g.price === "string" && g.price.trim() ? g.price.trim() : "—";

    const toRelease = (g) =>
      typeof g.release === "string" && g.release.trim() ? g.release.trim() : "—";

    // ------------ map for template ------------
    const items = raw.map((g) => {
      // normalize icon -> GridFS filename
      const icon =
        typeof g.icon === "string" && g.icon.length
          ? g.icon.startsWith("images/")
            ? g.icon
            : `images/${g.icon}`
          : g.appid
          ? `images/img_${g.appid}.jpg`
          : null;

      const reviewsCount =
        (typeof g.positive === "number" ? g.positive : 0) +
        (typeof g.negative === "number" ? g.negative : 0);

      return {
        ...g,
        thumbUrl: icon
          ? `/images/file/${encodeURIComponent(icon)}`
          : `/static/img/placeholder.png`,
        display: {
          ratingPercent: toRating(g),
          priceText: toPrice(g),
          releaseText: toRelease(g),
          reviewsCount,
          lastReviewAt: g?.review_meta?.last_review_at
            ? new Date(g.review_meta.last_review_at).toISOString().slice(0, 10)
            : "—",
          // distanceKm is only shown when using "near" (we're not returning the distance value from $near; that's OK for now)
          distanceKm: null,
        },
      };
    });

    // optional debug
    // if (items[0]) console.log("Sample item", items[0].name, items[0].thumbUrl);

    // ------------ render ------------
    res.render("games", {
      q,
      sort,
      page,
      limit,
      total,
      pages,
      items,
      geoMode,
      lat,
      lng,
      radiusKm,
    });
  } catch (err) {
    console.error("Error in GET /games:", err);
    res.status(500).send("Internal Server Error");
  }
});

module.exports = router;
