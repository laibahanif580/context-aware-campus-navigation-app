import { describe, expect, it } from "vitest";

import { calculateCampusRoute } from "@/lib/campus-routing";

describe("CampusNav demo route calculations", () => {
  it("chooses the shortest 125 m path from the Main Entrance to the Main Library", () => {
    const route = calculateCampusRoute("main-entrance", "main-library", "shortest");

    expect(route?.distanceMeters).toBe(125);
    expect(route?.pathways.map((pathway) => pathway.id)).toEqual(["main-library-route"]);
  });

  it("chooses covered connectors when they are available", () => {
    const route = calculateCampusRoute("main-entrance", "main-library", "covered");

    expect(route?.pathways.map((pathway) => pathway.id)).toEqual([
      "main-arcade-link",
      "arcade-library-link",
    ]);
    expect(route?.preferenceMet).toBe(true);
  });

  it("keeps quiet routing away from the busy plaza cut-through", () => {
    const route = calculateCampusRoute("main-entrance", "science-block", "quiet");

    expect(route?.pathways.some((pathway) => pathway.id === "quad-science-cut")).toBe(false);
    expect(route?.preferenceMet).toBe(true);
  });

  it("recalculates around a closed pathway", () => {
    const route = calculateCampusRoute("main-entrance", "main-library", "shortest", [
      "main-library-route",
    ]);

    expect(route?.pathways.some((pathway) => pathway.id === "main-library-route")).toBe(false);
    expect(route?.distanceMeters).toBe(190);
  });

  it("returns no step-free route when the sample destination only connects by stairs", () => {
    const route = calculateCampusRoute("main-entrance", "seminar-204", "stepfree");

    expect(route).toBeNull();
  });

  it("does not create a route when the origin and destination are the same", () => {
    const route = calculateCampusRoute("main-entrance", "main-entrance", "shortest");

    expect(route).toBeNull();
  });
});