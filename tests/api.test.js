const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../src/app');

function startTestServer() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'apex-moto-test-'));
  const dataFilePath = path.join(tmpDir, 'showroom.json');
  const { app } = createApp({ dataFilePath });

  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${port}`,
        close: () =>
          new Promise((done) => {
            server.close(() => {
              fs.rmSync(tmpDir, { recursive: true, force: true });
              done();
            });
          })
      });
    });
  });
}

test('GET /api/health and frontend index.html load cleanly', async () => {
  const srv = await startTestServer();
  try {
    const healthRes = await fetch(`${srv.baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.status, 'ok');

    const htmlRes = await fetch(`${srv.baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.match(html, /APEX MOTO/);
  } finally {
    await srv.close();
  }
});

test('GET /api/bikes supports filtering and sorting', async () => {
  const srv = await startTestServer();
  try {
    const allRes = await fetch(`${srv.baseUrl}/api/bikes`);
    assert.equal(allRes.status, 200);
    const allJson = await allRes.json();
    assert.equal(allJson.bikes.length, 8);
    assert.ok(allJson.facets.brands.includes('Ducati'));

    const ducatiRes = await fetch(`${srv.baseUrl}/api/bikes?brand=Ducati&sort=price_desc`);
    const ducatiJson = await ducatiRes.json();
    assert.equal(ducatiJson.bikes.length, 2);
    assert.ok(ducatiJson.bikes[0].price >= ducatiJson.bikes[1].price);

    const searchRes = await fetch(`${srv.baseUrl}/api/bikes?search=Hayabusa`);
    const searchJson = await searchRes.json();
    assert.equal(searchJson.bikes.length, 1);
    assert.equal(searchJson.bikes[0].brand, 'Suzuki');
  } finally {
    await srv.close();
  }
});

test('POST / PATCH / DELETE /api/bikes manage inventory', async () => {
  const srv = await startTestServer();
  try {
    const createRes = await fetch(`${srv.baseUrl}/api/bikes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brand: 'Triumph',
        model: 'Daytona 765',
        category: 'Supersport',
        price: 18500,
        engineCc: 765,
        horsepower: 130,
        stock: 2
      })
    });
    assert.equal(createRes.status, 201);
    const { bike } = await createRes.json();
    assert.equal(bike.id, 'triumph-daytona-765');

    const patchRes = await fetch(`${srv.baseUrl}/api/bikes/${bike.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stock: 5 })
    });
    assert.equal(patchRes.status, 200);
    const patched = await patchRes.json();
    assert.equal(patched.bike.stock, 5);

    const delRes = await fetch(`${srv.baseUrl}/api/bikes/${bike.id}`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);

    const getMissing = await fetch(`${srv.baseUrl}/api/bikes/${bike.id}`);
    assert.equal(getMissing.status, 404);
  } finally {
    await srv.close();
  }
});

test('POST & PATCH /api/bookings handles reservation stock allocation and cancellation', async () => {
  const srv = await startTestServer();
  try {
    // Kawasaki Ninja H2R starts with stock 1
    const res = await fetch(`${srv.baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'reservation',
        bikeId: 'kawasaki-ninja-h2r',
        selectedColor: 'Mirror Coated Matte Spark Black',
        customerName: 'Samira Kapoor',
        email: 'samira@example.com',
        phone: '+1 415 555 0177',
        preferredDate: '2026-12-18'
      })
    });
    assert.equal(res.status, 201);
    const { booking, bike } = await res.json();
    assert.equal(bike.stock, 0);

    // Second reservation while stock is 0 should return 409 Conflict
    const conflictRes = await fetch(`${srv.baseUrl}/api/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'reservation',
        bikeId: 'kawasaki-ninja-h2r',
        customerName: 'Alex Chen',
        email: 'alex@example.com',
        phone: '+1 415 555 0188',
        preferredDate: '2026-12-19'
      })
    });
    assert.equal(conflictRes.status, 409);

    // Cancelling the first reservation restores stock back to 1
    const cancelRes = await fetch(`${srv.baseUrl}/api/bookings/${booking.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'cancelled' })
    });
    assert.equal(cancelRes.status, 200);

    const bikeAfter = await (await fetch(`${srv.baseUrl}/api/bikes/kawasaki-ninja-h2r`)).json();
    assert.equal(bikeAfter.bike.stock, 1);
  } finally {
    await srv.close();
  }
});
