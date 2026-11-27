import test from "node:test";
import assert from "node:assert/strict";
import { rankPossibleMatches, scorePossibleMatch } from "./matches.js";

test("scores same-category wallet reports highly", () => {
  const lost = {
    _id: "1",
    type: "lost",
    reporter: "ananya",
    category: "Wallet",
    itemName: "Brown leather wallet",
    location: "Central Library",
    status: "open",
  };
  const found = {
    _id: "2",
    type: "found",
    reporter: "aarav",
    category: "Wallet",
    itemName: "Leather wallet",
    location: "Central Library",
    status: "open",
  };
  assert.ok(scorePossibleMatch(lost, found) >= 0.5);
});

test("does not suggest same report type", () => {
  const a = { _id: "1", type: "lost", reporter: "a", category: "Wallet", itemName: "wallet", location: "Library", status: "open" };
  const b = { _id: "2", type: "lost", reporter: "b", category: "Wallet", itemName: "wallet", location: "Library", status: "open" };
  assert.equal(scorePossibleMatch(a, b), 0);
});

test("ranks and labels suggestions", () => {
  const source = {
    _id: "1",
    type: "lost",
    reporter: "meera",
    category: "Charger",
    itemName: "Laptop charger",
    location: "Lecture Hall A",
    status: "open",
  };
  const ranked = rankPossibleMatches(source, [
    {
      _id: "2",
      type: "found",
      reporter: "kabir",
      category: "Charger",
      itemName: "Dell laptop charger",
      location: "Lecture Hall A",
      status: "open",
    },
    {
      _id: "3",
      type: "found",
      reporter: "x",
      category: "Keys",
      itemName: "House keys",
      location: "Parking Lot",
      status: "open",
    },
  ]);
  assert.equal(ranked.length, 1);
  assert.match(ranked[0].suggestionLabel, /not a confirmed match/i);
});
