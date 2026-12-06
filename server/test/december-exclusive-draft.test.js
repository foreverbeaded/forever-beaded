const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { SEED_PRODUCTS } = require("../catalogue");
const slug = "merry-christmas-beaded-wall-hanging";
const image = "images/christmas-collection/" + slug + "-reference.jpg";

test("December wall hanging remains isolated and unorderable", () => {
  const root = path.join(__dirname,"../..");
  assert.ok(!SEED_PRODUCTS.some(p=>p.slug===slug));
  assert.equal(SEED_PRODUCTS.find(p=>p.id===193).basePriceCents,3500);
  assert.ok(fs.statSync(path.join(root,image)).size>0);
  for (const entry of ["christmas-collection.html","js/product-catalogue.js"]) {
    assert.ok(!fs.readFileSync(path.join(root,entry),"utf8").includes(slug),entry);
  }
  for (const entry of ["monthly-exclusive.html","index.html","collections.html"]) {
    const html=fs.readFileSync(path.join(root,entry),"utf8");
    assert.ok(html.includes(image),entry);
    assert.doesNotMatch(html,/November Exclusive|november-2026|glow-in-the-dark-christmas-ornament/i,entry);
    assert.doesNotMatch(html,/Coming Soon|Estimated launch price|Approved design reference|five hours/i,entry);
  }
  const monthly=fs.readFileSync(path.join(root,"monthly-exclusive.html"),"utf8");
  const card=monthly.match(/<article class="monthly-exclusive-card"[\s\S]*?<\/article>/)[0];
  assert.match(card,/data-status="draft"/);
  assert.match(card,/>December Limited Edition<\/p>/);
  assert.match(card,/>Design preview<\/p>/);
  assert.ok(card.includes(">CA$199.99</p>"));
  assert.doesNotMatch(card,/<(?:form|button)\b|data-product-id|229\.99/);
  assert.deepEqual([...card.matchAll(/href="([^"]+)"/g)].map(match=>match[1]),[
    "create.html?design="+slug+"#homeDesignBuilder"
  ]);
  const designer=fs.readFileSync(path.join(root,"create.html"),"utf8");
  const panel=designer.match(/<section id="wallHangingPreview"[\s\S]*?<\/section>/)[0];
  assert.ok(panel.includes(image));
  assert.ok(panel.includes("CA$199.99"));
  assert.match(panel,/Wooden dowel and cord/);
  assert.doesNotMatch(panel,/<(?:input|select|button)\b|keychain|Coming Soon/i);
  const app=fs.readFileSync(path.join(root,"js/app.js"),"utf8");
  assert.doesNotMatch(app,/November|november-2026|design=glow-in-the-dark-christmas-ornament/i);
  assert.match(app,/Preview the December Exclusive/);
});
