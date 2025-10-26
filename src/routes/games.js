// src/routes/games.js
const express = require("express");
const router = express.Router();
const { connect } = require("../db/mongo");

router.get("/", async (req, res) => {
  try {
    const q     = (req.query.q || "").trim();
    const sort  = (req.query.sort || "name").toString();
    const page  = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 12)));
    const skip  = (page - 1) * limit;

    const { db } = await connect();
    const col = db.collection("games");

    // ---- filter: search name + genre (your schema)
    const filter = {};
    if (q) {
      const rx = new RegExp(q, "i");
      filter.$or = [{ name: rx }, { genre: rx }];
    }

    // ---- sort: strings are fine for now
    const sortSpec = {};
    if (sort === "-rating")      sortSpec.rating  = -1;
    else if (sort === "rating")  sortSpec.rating  = 1;
    else if (sort === "-release") sortSpec.release = -1;
    else if (sort === "release")  sortSpec.release = 1;
    else                          sortSpec.name    = 1;

    // ---- projection: only fields you actually have
    const cursor = col.find(filter)
      .project({
        appid: 1,
        name: 1,
        icon: 1,              // "img_413150.jpg"
        price: 1,             // "₹ 479"
        rating: 1,            // "97.67%"
        release: 1,           // "Feb 2016"
        genre: 1,             // "Indie, RPG, Simulation"
        positive: 1, negative: 1,
        "review_meta.reviews_count": 1,
        "review_meta.last_review_at": 1,
      })
      .sort(sortSpec)
      .skip(skip)
      .limit(limit);

    const raw   = await cursor.toArray();
    const total = await col.countDocuments(filter);
    const pages = Math.max(1, Math.ceil(total / limit));

    // ---- display helpers (defensive)
    const toRating = (g) => {
      if (typeof g.rating === "string" && g.rating.trim()) {
        const n = Number(g.rating.replace("%","").trim());
        if (!Number.isNaN(n)) return n;
      }
      if (typeof g.positive === "number" && typeof g.negative === "number") {
        const tot = g.positive + g.negative;
        if (tot > 0) return Math.round((g.positive / tot) * 100);
      }
      return null;
    };

    const toPrice = (g) =>
      (typeof g.price === "string" && g.price.trim()) ? g.price.trim() : "—";

    const toRelease = (g) =>
      (typeof g.release === "string" && g.release.trim()) ? g.release.trim() : "—";

    const items = raw.map((g) => {
    // normalize icon path → GridFS filename
        const icon = (typeof g.icon === "string" && g.icon.length)
            ? (g.icon.startsWith("images/") ? g.icon : `images/${g.icon}`)
            : (g.appid ? `images/img_${g.appid}.jpg` : null);

        // derive values
        const ratingPercent = toRating(g);
        const priceText = toPrice(g);
        const releaseText = toRelease(g);

        // ✅ new: compute total reviews
        const reviewsCount =
            (typeof g.positive === "number" ? g.positive : 0) +
            (typeof g.negative === "number" ? g.negative : 0);

        // optional: compute last review date if you want to later fetch from your reviews collection
        // const lastReviewAt = g?.review_meta?.last_review_at
        //     ? new Date(g.review_meta.last_review_at).toISOString().slice(0, 10)
        //     : "—";

        return {
            ...g,
            thumbUrl: icon
            ? `/images/file/${encodeURIComponent(icon)}`
            : `/static/img/placeholder.png`,
            display: {
            ratingPercent,
            priceText,
            releaseText,
            reviewsCount,
            },
        };
    });


    // optional: peek one item in console for debugging
    if (items[0]) {
      console.log("Sample item:", {
        name: items[0].name,
        thumbUrl: items[0].thumbUrl,
        rating: items[0].display.ratingPercent,
        price: items[0].display.priceText,
        release: items[0].display.releaseText
      });
    }

    // ---- render directly (no Promise wrapper)
    res.render("games", { q, sort, page, limit, total, pages, items });
  } catch (err) {
    console.error("Error in GET /games:", err);
    res.status(500).send("Internal Server Error");
  }
});

module.exports = router;
