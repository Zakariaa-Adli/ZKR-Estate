import { describe, expect, it } from "vitest";
import { isAllowedImageUrl } from "@/lib/images";
import {
  appointmentSchema,
  appointmentUpdateSchema,
  favoriteSchema,
  propertySchema,
  registerSchema
} from "@/lib/validations";

const validProperty = {
  title: "Beautiful apartment",
  description: "A long enough description for the listing.",
  price: 1200000,
  city: "Casablanca",
  type: "Apartment",
  bedrooms: 3,
  bathrooms: 2,
  area: 120,
  images: "/properties/property1.jpg",
  status: "FOR_SALE" as const
};

describe("registerSchema", () => {
  it("drops a role supplied by the client", () => {
    const parsed = registerSchema.safeParse({
      name: "Test User",
      email: "test@example.com",
      password: "secret123",
      role: "AGENT"
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect("role" in parsed.data).toBe(false);
    }
  });

  it("rejects a short password", () => {
    const parsed = registerSchema.safeParse({
      name: "Test User",
      email: "test@example.com",
      password: "123"
    });
    expect(parsed.success).toBe(false);
  });
});

describe("isAllowedImageUrl", () => {
  it("accepts local paths and allowlisted HTTPS hosts", () => {
    expect(isAllowedImageUrl("/properties/property1.jpg")).toBe(true);
    expect(
      isAllowedImageUrl("https://images.unsplash.com/photo-123?w=800")
    ).toBe(true);
  });

  it("rejects other hosts, protocol-relative URLs and http", () => {
    expect(isAllowedImageUrl("https://evil.example/a.jpg")).toBe(false);
    expect(isAllowedImageUrl("//evil.example/a.jpg")).toBe(false);
    expect(isAllowedImageUrl("http://images.unsplash.com/a.jpg")).toBe(false);
    expect(isAllowedImageUrl("javascript:alert(1)")).toBe(false);
    expect(isAllowedImageUrl("")).toBe(false);
  });
});

describe("propertySchema", () => {
  it("accepts a valid property", () => {
    expect(propertySchema.safeParse(validProperty).success).toBe(true);
  });

  it("rejects disallowed image hosts", () => {
    expect(
      propertySchema.safeParse({ ...validProperty, images: "https://evil.example/a.jpg" })
        .success
    ).toBe(false);
  });

  it("rejects non-numeric price values", () => {
    expect(
      propertySchema.safeParse({ ...validProperty, price: "1200000" }).success
    ).toBe(false);
  });

  it("requires at least one image", () => {
    expect(propertySchema.safeParse({ ...validProperty, images: "" }).success).toBe(
      false
    );
  });
});

describe("favoriteSchema", () => {
  it("requires a propertyId", () => {
    expect(favoriteSchema.safeParse({ propertyId: "" }).success).toBe(false);
    expect(favoriteSchema.safeParse({}).success).toBe(false);
    expect(favoriteSchema.safeParse({ propertyId: "prop-1" }).success).toBe(true);
  });
});

describe("appointmentSchema", () => {
  it("accepts a valid date and rejects an invalid one", () => {
    expect(
      appointmentSchema.safeParse({
        date: "2026-12-31T10:00",
        propertyId: "prop-1"
      }).success
    ).toBe(true);
    expect(
      appointmentSchema.safeParse({ date: "not-a-date", propertyId: "prop-1" })
        .success
    ).toBe(false);
  });
});

describe("appointmentUpdateSchema", () => {
  it("accepts valid statuses only", () => {
    expect(appointmentUpdateSchema.safeParse({ id: "a1", status: "CONFIRMED" }).success).toBe(
      true
    );
    expect(appointmentUpdateSchema.safeParse({ id: "a1", status: "DELETED" }).success).toBe(
      false
    );
    expect(appointmentUpdateSchema.safeParse({ id: "", status: "CONFIRMED" }).success).toBe(
      false
    );
  });
});
