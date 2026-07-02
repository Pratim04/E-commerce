const Subscriber = require("../models/Subscriber");

// POST /api/subscribers/subscribe  (public)
const subscribe = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.trim()) {
      return res.status(400).json({ message: "Email is required." });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await Subscriber.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(200).json({ message: "You're already subscribed!" });
    }

    const subscriber = await Subscriber.create({ email: normalizedEmail });
    res.status(201).json({ message: "Subscribed successfully!", subscriber });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// GET /api/subscribers  (admin only)
const getSubscribers = async (req, res) => {
  try {
    const subscribers = await Subscriber.find().sort({ createdAt: -1 });
    res.json({ subscribers });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

// DELETE /api/subscribers/:id  (admin only)
const deleteSubscriber = async (req, res) => {
  try {
    const subscriber = await Subscriber.findById(req.params.id);
    if (!subscriber) {
      return res.status(404).json({ message: "Subscriber not found." });
    }
    await subscriber.deleteOne();
    res.json({ message: "Subscriber removed." });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
};

module.exports = { subscribe, getSubscribers, deleteSubscriber };