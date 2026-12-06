const express = require('express');

function createBikesRouter(store) {
  const router = express.Router();

  router.get('/', (req, res) => {
    const {
      brand,
      category,
      search,
      minPrice,
      maxPrice,
      inStock,
      sort = 'featured'
    } = req.query;

    const allBikes = store.listBikes();
    let results = allBikes;

    if (brand && brand !== 'All') {
      const targetBrand = String(brand).toLowerCase();
      results = results.filter((b) => b.brand.toLowerCase() === targetBrand);
    }

    if (category && category !== 'All') {
      const targetCategory = String(category).toLowerCase();
      results = results.filter((b) => b.category.toLowerCase() === targetCategory);
    }

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      results = results.filter(
        (b) =>
          b.brand.toLowerCase().includes(q) ||
          b.model.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          b.engineType.toLowerCase().includes(q) ||
          b.description.toLowerCase().includes(q)
      );
    }

    if (minPrice !== undefined && minPrice !== '') {
      const min = Number(minPrice);
      if (Number.isFinite(min)) {
        results = results.filter((b) => b.price >= min);
      }
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      const max = Number(maxPrice);
      if (Number.isFinite(max)) {
        results = results.filter((b) => b.price <= max);
      }
    }

    if (inStock === 'true') {
      results = results.filter((b) => b.stock > 0);
    }

    const sorters = {
      featured: (a, b) => Number(b.featured) - Number(a.featured) || b.horsepower - a.horsepower,
      price_asc: (a, b) => a.price - b.price,
      price_desc: (a, b) => b.price - a.price,
      hp_desc: (a, b) => b.horsepower - a.horsepower,
      top_speed_desc: (a, b) => b.topSpeedKmh - a.topSpeedKmh
    };
    const sortFn = sorters[sort] || sorters.featured;
    results = [...results].sort(sortFn);

    const brands = ['All', ...new Set(allBikes.map((b) => b.brand))];
    const categories = ['All', ...new Set(allBikes.map((b) => b.category))];

    res.json({
      bikes: results,
      total: results.length,
      facets: { brands, categories },
      summary: store.getSummary()
    });
  });

  router.get('/:id', (req, res) => {
    const bike = store.getBikeById(req.params.id);
    if (!bike) {
      return res.status(404).json({ error: 'Motorcycle not found.' });
    }
    res.json({ bike });
  });

  router.post('/', (req, res) => {
    const { brand, model, price, engineCc, horsepower } = req.body || {};

    if (!brand || !String(brand).trim()) {
      return res.status(400).json({ error: 'Brand is required.' });
    }
    if (!model || !String(model).trim()) {
      return res.status(400).json({ error: 'Model name is required.' });
    }
    if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
      return res.status(400).json({ error: 'A valid positive price is required.' });
    }
    if (!Number.isFinite(Number(engineCc)) || Number(engineCc) <= 0) {
      return res.status(400).json({ error: 'A valid engine displacement (cc) is required.' });
    }
    if (!Number.isFinite(Number(horsepower)) || Number(horsepower) <= 0) {
      return res.status(400).json({ error: 'A valid horsepower value is required.' });
    }

    const created = store.createBike(req.body);
    res.status(201).json({ bike: created, summary: store.getSummary() });
  });

  router.patch('/:id', (req, res) => {
    const { price, stock, featured, badge } = req.body || {};
    if (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) <= 0)) {
      return res.status(400).json({ error: 'Price must be a positive number.' });
    }
    if (stock !== undefined && (!Number.isFinite(Number(stock)) || Number(stock) < 0)) {
      return res.status(400).json({ error: 'Stock cannot be negative.' });
    }

    const updated = store.updateBike(req.params.id, { price, stock, featured, badge });
    if (!updated) {
      return res.status(404).json({ error: 'Motorcycle not found.' });
    }
    res.json({ bike: updated, summary: store.getSummary() });
  });

  router.delete('/:id', (req, res) => {
    const deleted = store.deleteBike(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Motorcycle not found.' });
    }
    res.json({ deleted: true, summary: store.getSummary() });
  });

  return router;
}

module.exports = { createBikesRouter };
