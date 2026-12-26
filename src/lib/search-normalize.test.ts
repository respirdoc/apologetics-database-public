import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  compactSearchText,
  isSearchableQuery,
  matchesSearch,
  normalizeSearchText,
  searchTerms,
} from "./search-normalize.ts";

const P98_HAY =
  "The Size and Age of the Tradition manuscripts 𝔓98 Revelation unpublished IFAO strip P.IFAO inv. 237b";
const JOSEPHUS_HAY =
  "Josephus, Antiquities 18.63–64 — the Testimonium Flavianum jesus Josephus Jewish Antiquities 18.63-64";
const ISAIAH_HAY = "The Great Isaiah Scroll (1QIsaᵃ) manuscripts Dead Sea Scrolls";
const FINE_TUNING_HAY =
  "Fine-Tuning of Fundamental Constants and Cosmological Parameters science 1 in 10^120";
const PHILOSOPHY_HAY = "Evolutionary Argument Against Naturalism Plantinga EAAN philosophy";

describe("normalizeSearchText", () => {
  it("collapses whitespace and ignores punctuation", () => {
    assert.equal(normalizeSearchText("  Josephus,  18.63  "), "josephus 18 63");
    assert.equal(normalizeSearchText("don't"), "dont");
    assert.equal(normalizeSearchText("fine-tuning"), "fine tuning");
  });

  it("folds papyrus sigla, superscripts, and diacritics", () => {
    assert.equal(normalizeSearchText("𝔓98"), "p98");
    assert.equal(normalizeSearchText("P.98"), "p 98");
    assert.equal(compactSearchText("P 98"), "p98");
    assert.equal(compactSearchText("1QIsaᵃ"), "1qisaa");
    assert.equal(normalizeSearchText("école"), "ecole");
  });
});

describe("searchTerms", () => {
  it("joins catalog fragments and drops leftover single letters", () => {
    assert.deepEqual(searchTerms("p 98"), ["p98"]);
    assert.deepEqual(searchTerms("P.98"), ["p98"]);
    assert.deepEqual(searchTerms("1 qisa"), ["1qisa"]);
    assert.deepEqual(searchTerms("josephus antiquities 18 63"), [
      "josephus",
      "antiquities",
      "18",
      "63",
    ]);
  });
});

describe("matchesSearch", () => {
  it("finds 𝔓98 from common typed forms", () => {
    for (const query of ["p98", "P 98", "p.98", "𝔓98", "p 98"]) {
      assert.equal(matchesSearch(P98_HAY, query), true, query);
    }
  });

  it("finds Josephus 18.63 and the Testimonium from loose queries", () => {
    for (const query of [
      "josephus 18.63",
      "josephus antiquities 18 63",
      "testimonium",
      "Testimonium Flavianum",
    ]) {
      assert.equal(matchesSearch(JOSEPHUS_HAY, query), true, query);
    }
  });

  it("finds 1QIsa from compacted typing", () => {
    assert.equal(matchesSearch(ISAIAH_HAY, "1qisa"), true);
    assert.equal(matchesSearch(ISAIAH_HAY, "1QIsa"), true);
    assert.equal(matchesSearch(ISAIAH_HAY, "isaiah scroll"), true);
  });

  it("does not treat a lone p as a match-all, or dump unrelated entries", () => {
    assert.equal(isSearchableQuery("p"), false);
    assert.equal(isSearchableQuery("p."), false);
    assert.equal(matchesSearch(FINE_TUNING_HAY, "p 98"), false);
    assert.equal(matchesSearch(PHILOSOPHY_HAY, "p 98"), false);
    assert.equal(matchesSearch(FINE_TUNING_HAY, "p98"), false);
    assert.equal(matchesSearch(JOSEPHUS_HAY, "p98"), false);
    assert.equal(matchesSearch(P98_HAY, "josephus 18.63"), false);
    assert.equal(matchesSearch(ISAIAH_HAY, "testimonium"), false);
  });
});
