import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startDb } from "./db.mjs";

let db, pool;
before(async () => { db = await startDb(); pool = db.pool; });
after(async () => { await db?.stop(); });

const variant = async (sku) => (await pool.query("select * from product_variants where sku=$1", [sku])).rows[0];
const setStock = (sku, n) => pool.query("update product_variants set stock_quantity=$2 where sku=$1", [sku, n]);
const order = async (items, email = "buyer@example.com") =>
  (await pool.query("select create_order($1,$2) as o", [
    JSON.stringify({ name: "Test", email, phone: "9999999999", address: { line1: "x" } }),
    JSON.stringify(items),
  ])).rows[0].o;
const status = async (id) => (await pool.query("select * from orders where id=$1", [id])).rows[0];

test("20 simultaneous buyers of the last unit: exactly one wins", async () => {
  await setStock("AVLM-EB", 1);
  const v = await variant("AVLM-EB");
  const results = await Promise.allSettled(
    Array.from({ length: 20 }, (_, i) => order([{ variant_id: v.id, quantity: 1 }], `b${i}@example.com`)),
  );
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  for (const r of results.filter((r) => r.status === "rejected")) assert.match(r.reason.message, /OUT_OF_STOCK/);
  assert.equal((await variant("AVLM-EB")).stock_quantity, 0);
});

test("opposite-order multi-item carts do not deadlock or oversell", async () => {
  await setStock("AVLM-PG", 10);
  await setStock("AVLM-VD", 10);
  const a = (await variant("AVLM-PG")).id, b = (await variant("AVLM-VD")).id;
  const line = (id) => ({ variant_id: id, quantity: 1 });
  const results = await Promise.allSettled(
    Array.from({ length: 30 }, (_, i) => order(i % 2 ? [line(a), line(b)] : [line(b), line(a)])),
  );
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 10);
  for (const r of results.filter((r) => r.status === "rejected")) assert.match(r.reason.message, /OUT_OF_STOCK/);
  assert.equal((await variant("AVLM-PG")).stock_quantity, 0);
  assert.equal((await variant("AVLM-VD")).stock_quantity, 0);
});

test("a failed line rolls back the whole cart", async () => {
  await setStock("AVLM-PG", 5);
  await setStock("AVLM-MM", 0);
  const a = await variant("AVLM-PG"), z = await variant("AVLM-MM");
  await assert.rejects(order([{ variant_id: a.id, quantity: 2 }, { variant_id: z.id, quantity: 1 }]), /OUT_OF_STOCK/);
  assert.equal((await variant("AVLM-PG")).stock_quantity, 5);
});

test("server prices the order and discounts only the first one", async () => {
  await setStock("AVLM-PG", 20);
  const v = await variant("AVLM-PG");
  const first = await order([{ variant_id: v.id, quantity: 2, unit_price: 1 }], "new@example.com");
  assert.equal(Number(first.total_amount), 1358.3); // 2 x 799 - 15%
  await pool.query("select mark_order_paid($1,'pay_1')", [first.id]);
  const second = await order([{ variant_id: v.id, quantity: 1 }], "NEW@example.com");
  assert.equal(Number(second.total_amount), 799);
});

test("release restores stock once; paying twice is harmless", async () => {
  await setStock("AVLM-CS", 4);
  const v = await variant("AVLM-CS");
  const o = await order([{ variant_id: v.id, quantity: 3 }]);
  const release = async () => (await pool.query("select release_order($1) r", [o.id])).rows[0].r;
  assert.equal(await release(), true);
  assert.equal(await release(), false);
  assert.equal((await variant("AVLM-CS")).stock_quantity, 4);

  // payment lands after release, stock still there: reserved again
  await pool.query("select mark_order_paid($1,'pay_2')", [o.id]);
  await pool.query("select mark_order_paid($1,'pay_2')", [o.id]);
  assert.equal((await variant("AVLM-CS")).stock_quantity, 1);
  assert.equal((await status(o.id)).payment_status, "paid");
  assert.equal(await release(), false, "a paid order cannot be released");
});

test("late payment with no stock left is flagged for refund", async () => {
  await setStock("AVLM-RR", 1);
  const v = await variant("AVLM-RR");
  const late = await order([{ variant_id: v.id, quantity: 1 }]);
  await pool.query("update orders set expires_at = now() - interval '1 minute' where id=$1", [late.id]);
  await pool.query("select release_expired_orders()");
  await order([{ variant_id: v.id, quantity: 1 }]);
  const r = await pool.query("select mark_order_paid($1,'pay_3') s", [late.id]);
  assert.equal(r.rows[0].s, "refund_required");
  assert.equal((await variant("AVLM-RR")).stock_quantity, 0);
});

test("RLS: the public cannot read orders, call stock functions or edit stock", async () => {
  const c = await pool.connect();
  try {
    await c.query("set role anon");
    await assert.rejects(c.query("select * from orders"), /permission denied/);
    await assert.rejects(c.query("select create_order('{}','[]')"), /permission denied/);
    await assert.rejects(c.query("select mark_order_paid(gen_random_uuid(),'x')"), /permission denied/);
    await assert.rejects(c.query("update product_variants set stock_quantity=999"), /permission denied/);
    assert.ok((await c.query("select * from products")).rowCount > 0);
    // signed in but not an admin
    await c.query("set role authenticated");
    await c.query("select set_config('request.jwt.claim.sub', gen_random_uuid()::text, false)");
    assert.equal((await c.query("select * from orders")).rowCount, 0);
    assert.equal((await c.query("update product_variants set stock_quantity=999")).rowCount, 0);
    await assert.rejects(c.query("select admin_set_order_status(gen_random_uuid(),'shipped')"), /FORBIDDEN/);
  } finally {
    await c.query("reset role");
    c.release();
  }
});
