const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { SEED_PRODUCTS } = require("../catalogue");
const wallHanging = require("../../js/wall-hanging-preview");
const slug = "merry-christmas-beaded-wall-hanging";
const image = "images/christmas-collection/" + slug + "-reference.jpg";

test("December wall hanging remains isolated and unorderable", () => {
  const root = path.join(__dirname,"../..");
  assert.ok(!SEED_PRODUCTS.some(p=>p.slug===slug));
  assert.equal(SEED_PRODUCTS.find(p=>p.id===193).basePriceCents,3500);
  assert.ok(fs.statSync(path.join(root,image)).size>0);
  assert.ok(!fs.readFileSync(path.join(root,"js/product-catalogue.js"),"utf8").includes(slug));
  const christmas=fs.readFileSync(path.join(root,"christmas-collection.html"),"utf8");
  const christmasFeature=christmas.match(/<article class="christmas-december-feature"[\s\S]*?<\/article>/)[0];
  assert.ok(christmasFeature.includes(image));
  assert.ok(christmasFeature.includes("CA$199.99"));
  assert.match(christmasFeature,/>Design preview<\/small>/);
  assert.doesNotMatch(christmasFeature,/<(?:form|button)\b|data-product-id|229\.99/);
  assert.deepEqual([...christmasFeature.matchAll(/href="([^"]+)"/g)].map(match=>match[1]),[
    "create.html?design="+slug+"#homeDesignBuilder"
  ]);
  assert.equal((christmas.match(/class="product-card" data-favourite-key=/g)||[]).length,20);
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
  assert.ok(designer.indexOf('id="wallHangingReferenceCaption"') < designer.indexOf('id="homeDesignBuilder"'));
  assert.equal(wallHanging.product.referenceImageUrl,image);
  assert.deepEqual(wallHanging.product.previewPartDefaults,{Lettering:"Red","Christmas tree":"Green","Decorative details":"Green"});
  assert.equal(wallHanging.product.previewAccentDefault,"Red");
  assert.equal(wallHanging.product.basePrice,19999);
  assert.equal(wallHanging.product.requiresHardwareSelection,false);
  assert.equal(wallHanging.product.supportsPersonalization,true);
  assert.match(wallHanging.product.attachmentDescription,/Wooden dowel, hanging cord/);
  assert.doesNotMatch(designer,/Ordering is unavailable for this design|Coming Soon/i);
  const app=fs.readFileSync(path.join(root,"js/app.js"),"utf8");
  assert.doesNotMatch(app,/November|november-2026|design=glow-in-the-dark-christmas-ornament/i);
  assert.match(app,/Preview the December Exclusive/);
});

test("wall hanging lettering is rendered as beads and fits bounded rows", () => {
  assert.deepEqual(wallHanging.lettering(""),["MERRY","CHRISTMAS"]);
  assert.deepEqual(wallHanging.lettering("happy holidays"),["HAPPY","HOLIDAYS"]);
  assert.deepEqual(wallHanging.lettering("Gladlyn / Noël"),null);
  assert.equal(wallHanging.lettering("ABCDEFGHIJ"),null);
  assert.deepEqual(wallHanging.lettering("SAM / JO"),["SAM","JO"]);
  const preview={id:"test",dataset:{}};
  const paint=value=>({White:"#fff",Red:"#f00",Green:"#080"}[value]);
  wallHanging.render(preview,{mainColour:"White",partSelections:[]},"",paint);
  const original=preview.innerHTML;
  wallHanging.render(preview,{mainColour:"White",partSelections:[]},"SAM",paint);
  assert.notEqual(preview.innerHTML,original);
  assert.doesNotMatch(preview.innerHTML,/<text\b|>SAM</);
});

test("wall hanging customization preserves the reference proportions and fixed bead positions", () => {
  const preview={id:"test",dataset:{}};
  const draw=(wording,mainColour,accentColour)=> {
    wallHanging.render(preview,{mainColour,accentColour,partSelections:[]},wording,value=>({White:"#fff",Blue:"#3478d4",Red:"#f00",Pink:"#f8c",Green:"#080"}[value]));
    return preview.innerHTML;
  };
  const original=draw("","White","Red");
  const customised=draw("ABCDEGHIJ / SAM","Blue","Pink");
  const shape=html=>html.replace(/ fill="#[a-f0-9]+"/gi,"");
  const layer=(html,name)=>html.match(new RegExp('<g data-layer="'+name+'"[^>]*>[\\s\\S]*?</g>'))[0];
  assert.match(original,/viewBox="0 0 1254 1254"/);
  for(const name of ["panel","dowel","fringe"]) assert.equal(shape(layer(original,name)),shape(layer(customised,name)));
  assert.equal((layer(original,"fringe").match(/<path/g)||[]).length,17);
  assert.notEqual(layer(original,"lettering-0"),layer(customised,"lettering-0"));
  for(const row of [0,1]) assert.equal(shape(layer(original,"lettering-"+row)),shape(layer(customised,"lettering-"+row)));
});
