import { describe, test, expect } from "vitest";

import { calculateSettlement } from "./settlement";

describe("Settlement Logic Tests", () => {

  test("Even split among 3 people", () => {
    const participants = [
      { id: 1, name: "A", paid: 300 },
      { id: 2, name: "B", paid: 0 },
      { id: 3, name: "C", paid: 0 }
    ];

    const result = calculateSettlement(participants, 300, "even");

    expect(result.transactions).toEqual([
      { from: "B", to: "A", amount: 100 },
      { from: "C", to: "A", amount: 100 }
    ]);
  });


  test("Multiple creditors", () => {
    const participants = [
      { id: 1, name: "A", paid: 200 },
      { id: 2, name: "B", paid: 100 },
      { id: 3, name: "C", paid: 0 }
    ];

    const result = calculateSettlement(participants, 300, "even");

    expect(result.transactions).toEqual([
      { from: "C", to: "A", amount: 100 }
    ]);
  });


  test("Custom split correct", () => {
    const participants = [
      { id: 1, name: "A", paid: 300 },
      { id: 2, name: "B", paid: 0 },
      { id: 3, name: "C", paid: 0 }
    ];

    const customAmounts = {
      1: 100,
      2: 100,
      3: 100
    };

    const result = calculateSettlement(participants, 300, "custom", customAmounts);

    expect(result.transactions.length).toBe(2);
    expect(result.transactions[0].amount).toBe(100);
  });


  test("Already settled case", () => {
    const participants = [
      { id: 1, name: "A", paid: 100 },
      { id: 2, name: "B", paid: 100 }
    ];

    const result = calculateSettlement(participants, 200, "even");

    expect(result.transactions).toEqual([]);
  });


  test("Custom split mismatch should throw error", () => {
    const participants = [
      { id: 1, name: "A", paid: 300 },
      { id: 2, name: "B", paid: 0 }
    ];

    const customAmounts = {
      1: 150,
      2: 100 
    };

    expect(() =>
      calculateSettlement(participants, 300, "custom", customAmounts)
    ).toThrow("Custom split must equal total amount");
  });

});
