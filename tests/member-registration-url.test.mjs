import test from "node:test";
import assert from "node:assert/strict";
import {
  GENERAL_REGISTRATION_URL,
  MEMBER_REGISTRATION_URL,
} from "../src/lib/member-registration-url.mjs";

test("utilise le lien Billetweb dédié aux membres", () => {
  assert.equal(
    MEMBER_REGISTRATION_URL,
    "https://www.billetweb.fr/mlk-ministry-school&ticket=7261552-7264929-7264930-7418374-7418386-7418378-7418391-7418395"
  );
});

test("utilise la page Billetweb générale pour les non-membres", () => {
  assert.equal(GENERAL_REGISTRATION_URL, "https://www.billetweb.fr/mlk-ministry-school");
});
