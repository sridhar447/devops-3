const fs = require('node:fs');
const path = require('node:path');
const { DEFAULT_BIKES, DEFAULT_BOOKINGS } = require('./seed');

class ShowroomStore {
  constructor(filePath) {
    this.filePath = filePath || path.join(__dirname, '..', '..', 'data', 'showroom.json');
    this.state = this._loadOrSeed();
  }

  _loadOrSeed() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (fs.existsSync(this.filePath)) {
      try {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.bikes) && Array.isArray(parsed.bookings)) {
          return parsed;
        }
      } catch (err) {
        console.warn(`Failed to parse ${this.filePath}, reseeding showroom data:`, err.message);
      }
    }

    const seeded = {
      bikes: structuredClone(DEFAULT_BIKES),
      bookings: structuredClone(DEFAULT_BOOKINGS)
    };
    this._save(seeded);
    return seeded;
  }

  _save(data = this.state) {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf8');
  }

  listBikes() {
    return structuredClone(this.state.bikes);
  }

  getBikeById(id) {
    const bike = this.state.bikes.find((item) => item.id === id);
    return bike ? structuredClone(bike) : null;
  }

  createBike(payload) {
    const slugBase = `${payload.brand}-${payload.model}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    let id = slugBase || `bike-${Date.now()}`;
    let suffix = 2;
    while (this.state.bikes.some((b) => b.id === id)) {
      id = `${slugBase}-${suffix++}`;
    }

    const bike = {
      id,
      brand: payload.brand.trim(),
      model: payload.model.trim(),
      year: Number(payload.year) || 2026,
      category: payload.category || 'Superbike',
      price: Number(payload.price),
      engineCc: Number(payload.engineCc),
      engineType: payload.engineType || 'Inline-4 DOHC',
      horsepower: Number(payload.horsepower),
      torqueNm: Number(payload.torqueNm) || 110,
      topSpeedKmh: Number(payload.topSpeedKmh) || 299,
      zeroToHundredSec: Number(payload.zeroToHundredSec) || 2.9,
      weightKg: Number(payload.weightKg) || 198,
      seatHeightMm: Number(payload.seatHeightMm) || 835,
      fuelCapacityL: Number(payload.fuelCapacityL) || 17,
      transmission: payload.transmission || '6-speed Quickshifter',
      brakes: payload.brakes || 'Brembo Stylema Radial',
      suspension: payload.suspension || 'Öhlins Fully Adjustable',
      badge: payload.badge || 'Showroom Arrival',
      featured: Boolean(payload.featured),
      stock: Number.isFinite(Number(payload.stock)) ? Math.max(0, Number(payload.stock)) : 1,
      silhouette: payload.silhouette || 'superbike',
      colorOptions:
        Array.isArray(payload.colorOptions) && payload.colorOptions.length > 0
          ? payload.colorOptions
          : [
              { name: 'Apex Crimson', hex: '#dc2626' },
              { name: 'Stealth Carbon', hex: '#27272a' }
            ],
      description:
        payload.description ||
        'High-performance sport motorcycle prepared and inspected for the Apex Moto showroom floor.'
    };

    this.state.bikes.unshift(bike);
    this._save();
    return structuredClone(bike);
  }

  updateBike(id, updates) {
    const idx = this.state.bikes.findIndex((b) => b.id === id);
    if (idx === -1) return null;

    const current = this.state.bikes[idx];
    const next = {
      ...current,
      ...(updates.price !== undefined ? { price: Number(updates.price) } : {}),
      ...(updates.stock !== undefined ? { stock: Math.max(0, Math.floor(Number(updates.stock))) } : {}),
      ...(updates.featured !== undefined ? { featured: Boolean(updates.featured) } : {}),
      ...(updates.badge !== undefined ? { badge: String(updates.badge).trim() } : {})
    };

    this.state.bikes[idx] = next;
    this._save();
    return structuredClone(next);
  }

  deleteBike(id) {
    const idx = this.state.bikes.findIndex((b) => b.id === id);
    if (idx === -1) return false;
    this.state.bikes.splice(idx, 1);
    this._save();
    return true;
  }

  listBookings() {
    return structuredClone(this.state.bookings).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  createBooking(payload) {
    const bikeIdx = this.state.bikes.findIndex((b) => b.id === payload.bikeId);
    if (bikeIdx === -1) {
      return { error: 'Selected motorcycle was not found.', status: 404 };
    }

    const bike = this.state.bikes[bikeIdx];
    const isReservation = payload.type === 'reservation';

    if (isReservation && bike.stock <= 0) {
      return { error: 'This model is currently out of showroom stock for reservation.', status: 409 };
    }

    if (isReservation) {
      this.state.bikes[bikeIdx] = { ...bike, stock: bike.stock - 1 };
    }

    const nextNum =
      this.state.bookings.reduce((max, item) => {
        const num = Number.parseInt(String(item.id).replace('BK-', ''), 10);
        return Number.isFinite(num) && num > max ? num : max;
      }, 1000) + 1;

    const booking = {
      id: `BK-${nextNum}`,
      type: isReservation ? 'reservation' : 'test_ride',
      bikeId: bike.id,
      bikeLabel: `${bike.brand} ${bike.model}`,
      selectedColor: payload.selectedColor || bike.colorOptions[0]?.name || 'Standard',
      customerName: payload.customerName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      preferredDate: payload.preferredDate,
      notes: (payload.notes || '').trim(),
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    this.state.bookings.unshift(booking);
    this._save();
    return { booking: structuredClone(booking), updatedBike: structuredClone(this.state.bikes[bikeIdx]) };
  }

  updateBookingStatus(id, status) {
    const idx = this.state.bookings.findIndex((b) => b.id === id);
    if (idx === -1) return null;

    const current = this.state.bookings[idx];
    const prevStatus = current.status;

    if (current.type === 'reservation') {
      const bikeIdx = this.state.bikes.findIndex((b) => b.id === current.bikeId);
      if (bikeIdx !== -1) {
        if (prevStatus !== 'cancelled' && status === 'cancelled') {
          this.state.bikes[bikeIdx].stock += 1;
        } else if (prevStatus === 'cancelled' && status !== 'cancelled') {
          if (this.state.bikes[bikeIdx].stock <= 0) {
            return { error: 'Cannot reactivate reservation: bike is out of stock.', status: 409 };
          }
          this.state.bikes[bikeIdx].stock -= 1;
        }
      }
    }

    this.state.bookings[idx] = { ...current, status };
    this._save();
    return { booking: structuredClone(this.state.bookings[idx]) };
  }

  getSummary() {
    const totalModels = this.state.bikes.length;
    const totalUnitsInStock = this.state.bikes.reduce((sum, b) => sum + b.stock, 0);
    const totalInventoryValue = this.state.bikes.reduce((sum, b) => sum + b.price * b.stock, 0);
    const activeTestRides = this.state.bookings.filter(
      (b) => b.type === 'test_ride' && b.status !== 'cancelled'
    ).length;
    const activeReservations = this.state.bookings.filter(
      (b) => b.type === 'reservation' && b.status !== 'cancelled'
    ).length;

    return {
      totalModels,
      totalUnitsInStock,
      totalInventoryValue,
      activeTestRides,
      activeReservations
    };
  }
}

module.exports = { ShowroomStore };
