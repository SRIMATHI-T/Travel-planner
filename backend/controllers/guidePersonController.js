const GuidePerson = require('../models/GuidePerson');

exports.create = async (req, res) => {
  try {
    const person = await GuidePerson.create(req.body);
    res.status(201).json(person);
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to create guide person' });
  }
};

exports.list = async (_req, res) => {
  try {
    const people = await GuidePerson.find().sort({ createdAt: -1 });
    res.json(people);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch guide persons' });
  }
};

exports.getQuote = async (req, res) => {
  try {
    const { id } = req.params;
    const { topic } = req.query;
    const person = await GuidePerson.findById(id);
    if (!person) return res.status(404).json({ message: 'Guide person not found' });
    const quotes = Array.isArray(person.quotes) ? person.quotes : [];
    if (!quotes.length) return res.status(404).json({ message: 'No quotes available for this person' });

    let pool = quotes;
    if (topic) {
      const t = String(topic).toLowerCase();
      pool = quotes.filter(q => Array.isArray(q.topics) && q.topics.some(tp => String(tp).toLowerCase().includes(t)));
      if (!pool.length) pool = quotes; // fallback
    }

    const pick = pool[Math.floor(Math.random() * pool.length)];
    res.json({
      person: {
        id: person._id,
        name: person.name,
        role: person.role,
        avatarUrl: person.avatarUrl,
      },
      quote: pick?.text || '',
      topics: pick?.topics || [],
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch quote' });
  }
};
