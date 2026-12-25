import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { reassinar } from "../src/lib/jwt.ts";

const b64 = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");
const token = (alg) => `${b64({ alg, typ: "JWT" })}.${b64({ nome: "João", exp: 1 })}.x`;

for (const bits of ["256", "384", "512"]) {
  test(`assina com HS${bits} e preserva acentos`, async () => {
    const { jwt, payload } = await reassinar(token(`HS${bits}`), "segredo", 123);
    const [h, p, s] = jwt.split(".");
    assert.equal(s, createHmac(`sha${bits}`, "segredo").update(`${h}.${p}`).digest("base64url"));
    assert.deepEqual(JSON.parse(Buffer.from(p, "base64url")), { nome: "João", exp: 123 });
    assert.equal(payload.nome, "João");
  });
}

test("recusa algoritmo assimétrico e token malformado", async () => {
  await assert.rejects(reassinar(token("RS256"), "s", 0), /RS256 não suportado/);
  await assert.rejects(reassinar("a.b", "s", 0), /3 partes/);
  await assert.rejects(reassinar("a.b.c", "s", 0), /JWT inválido/);
});
