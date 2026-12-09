import { describe, expect, it } from "vitest";

import { calculateIndoorRoute } from "@/lib/indoor-routing";

describe("CampusNav indoor routes", () => {
  it("calculates a room-to-room path across floors using the sample lift", () => {
    const route = calculateIndoorRoute("science-block", "science-entry", "cs-301");

    expect(route?.roomIds).toEqual([
      "science-entry",
      "science-lobby",
      "science-lift",
      "science-lift-2",
      "study-room",
      "cs-301",
    ]);
    expect(route?.connections.some((connection) => connection.connector === "lift")).toBe(true);
  });

  it("returns no route when the start and destination room are identical", () => {
    expect(calculateIndoorRoute("science-block", "science-entry", "science-entry")).toBeNull();
  });
});