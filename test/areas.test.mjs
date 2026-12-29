import test from "node:test";
import assert from "node:assert/strict";
import { betterArea, localityOf } from "../src/areas.js";

test("finds the locality just before the city", () => {
  assert.equal(localityOf("Kanpur", "Agarwal Building, 419/1, Mall Rd, General Ganj, Kanpur, Uttar Pradesh 208004"), "General Ganj");
  assert.equal(localityOf("Dhanbad", "Housing Colony Rd, Sardar Patel Nagar, Dhanbad, Jharkhand 826007"), "Sardar Patel Nagar");
});

test("matches case and spelling variants", () => {
  assert.equal(localityOf("Bokaro", "Plot 4, Co-operative colony, Bokaro Steel City, Jharkhand 827013"), "Cooperative Colony");
  assert.equal(localityOf("Alwar", "x, JYOTI NAGAR, Alwar, Rajasthan 301001"), "Jyoti Nagar");
});

test("unknown places stay Other", () => {
  assert.equal(localityOf("Kanpur", "Some Shop, Unknownpur, Kanpur, Uttar Pradesh 208001"), "Other");
  assert.equal(localityOf("Surat", "x, Adajan, Surat, Gujarat 395009"), "Other");
});

test("an area the older rules found is kept", () => {
  assert.equal(betterArea("Sector 4", "Bokaro", "Siwandih, Bokaro Steel City"), "Sector 4");
  assert.equal(betterArea("Other", "Bokaro", "x, Siwandih, Bokaro Steel City, Jharkhand 827010"), "Siwandih");
});
