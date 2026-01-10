import { NextResponse } from "next/server"

// Stub list of mini-games (Phase 1)
export async function GET() {
  // One built-in puzzle: sumEvenNumbers
  return NextResponse.json({
    items: [
      {
        id: 1,
        slug: "sum-even-numbers",
        type: "puzzle_code",
        title: "Coding Puzzle: sumEvenNumbers",
        description: "Implement sumEvenNumbers(arr) that returns the sum of all even integers in an array.",
        timeLimitMs: 5 * 60 * 1000,
        tests: [
          { input: [1, 2, 3, 4], expected: 6 },
          { input: [0, -2, 5], expected: -2 },
          { input: [2, 2, 2, 2], expected: 8 },
          { input: [1, 3, 5], expected: 0 }
        ],
      },
    ],
  })
}
