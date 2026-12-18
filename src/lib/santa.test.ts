import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  generarRespuesta,
  guardarCarta,
  MAX_CARTA_LENGTH,
  obtenerCartasRecientes,
  validarCartaInput,
} from "./santa.ts";

describe("validarCartaInput", () => {
  it("rechaza payloads que no son objetos", () => {
    const res = validarCartaInput(null);
    assert.equal(res.ok, false);
  });

  it("rechaza campos faltantes o no string", () => {
    const res = validarCartaInput({ nombre: "Ana", ciudad: 123, carta: "Hola" });
    assert.equal(res.ok, false);
  });

  it("rechaza nombre vacío y señala el campo nombre", () => {
    const res = validarCartaInput({
      nombre: "   ",
      ciudad: "Madrid",
      carta: "Hola Santa",
    });
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.field, "nombre");
    }
  });

  it("rechaza ciudad vacía y señala el campo ciudad", () => {
    const res = validarCartaInput({
      nombre: "Ana",
      ciudad: " ",
      carta: "Hola Santa",
    });
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.field, "ciudad");
    }
  });

  it("rechaza carta vacía y señala el campo carta", () => {
    const res = validarCartaInput({
      nombre: "Ana",
      ciudad: "Bogotá",
      carta: "\n  ",
    });
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.field, "carta");
    }
  });

  it("rechaza cartas que superan MAX_CARTA_LENGTH", () => {
    const res = validarCartaInput({
      nombre: "Ana",
      ciudad: "Bogotá",
      carta: "a".repeat(MAX_CARTA_LENGTH + 1),
    });
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.field, "carta");
    }
  });

  it("normaliza espacios y acepta entrada válida en el límite", () => {
    const texto = "a".repeat(MAX_CARTA_LENGTH);
    const res = validarCartaInput({
      nombre: "  Sofía  ",
      ciudad: "  Ciudad de México ",
      carta: ` ${texto} `,
    });
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.deepEqual(res.data, {
        nombre: "Sofía",
        ciudad: "Ciudad de México",
        carta: texto,
      });
    }
  });
});

describe("generarRespuesta y store en memoria", () => {
  it("genera una respuesta personalizada con nombre y ciudad", () => {
    const respuesta = generarRespuesta({
      nombre: "Mateo",
      ciudad: "Lima",
      carta: "Quiero un tren de juguete.",
    });
    assert.match(respuesta, /Mateo/);
    assert.match(respuesta, /Lima/);
  });

  it("guarda la carta en memoria y la retorna en obtenerCartasRecientes", () => {
    const registro = guardarCarta({
      nombre: "Lucía",
      ciudad: "Santiago",
      carta: "Feliz Navidad",
    });
    assert.ok(registro.id);
    assert.equal(registro.nombre, "Lucía");
    assert.equal(registro.ciudad, "Santiago");
    assert.ok(registro.respuesta.includes("Lucía"));

    const recientes = obtenerCartasRecientes();
    assert.equal(recientes[0]?.id, registro.id);
  });
});
