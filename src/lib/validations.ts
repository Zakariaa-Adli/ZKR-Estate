import { z } from "zod";
import { isAllowedImageUrl, parseImageList } from "@/lib/images";

const allowedImageMessage =
  "Images must be local paths or HTTPS URLs from an allowed image host";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters")
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required")
});

export const profileSchema = z.object({
  name: z.string().min(2),
  phone: z.string().max(30).optional(),
  avatar: z
    .string()
    .refine((v) => v === "" || isAllowedImageUrl(v), allowedImageMessage)
    .optional()
});

export const propertySchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  price: z.coerce.number().positive("Price must be positive"),
  city: z.string().min(2),
  type: z.string().min(2),
  bedrooms: z.coerce.number().int().min(0),
  bathrooms: z.coerce.number().int().min(0),
  area: z.coerce.number().int().min(0),
  images: z
    .string()
    .min(1, "At least one image URL is required")
    .superRefine((value, ctx) => {
      const list = parseImageList(value);
      if (list.length === 0) {
        ctx.addIssue({ code: "custom", message: "At least one image URL is required" });
        return;
      }
      for (const url of list) {
        if (!isAllowedImageUrl(url)) {
          ctx.addIssue({ code: "custom", message: allowedImageMessage });
          return;
        }
      }
    }),
  status: z.enum(["FOR_SALE", "FOR_RENT", "SOLD", "RENTED"])
});

export const searchSchema = z.object({
  city: z.string().optional(),
  status: z.enum(["FOR_SALE", "FOR_RENT"]).optional(),
  type: z.string().optional(),
  bedrooms: z.coerce.number().int().optional(),
  bathrooms: z.coerce.number().int().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional()
});

export const favoriteSchema = z.object({
  propertyId: z.string().min(1, "propertyId required")
});

export const messageSchema = z.object({
  content: z.string().min(1, "Message cannot be empty").max(2000, "Message is too long"),
  receiverId: z.string().min(1, "receiverId required")
});

export const appointmentSchema = z.object({
  date: z
    .string()
    .min(1, "Date is required")
    .refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date"),
  notes: z.string().max(1000, "Notes are too long").optional(),
  propertyId: z.string().min(1, "propertyId required")
});

export const appointmentUpdateSchema = z.object({
  id: z.string().min(1, "id required"),
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED"], {
    message: "Invalid data"
  })
});

export const siteSettingsSchema = z.object({
  siteName: z.string().min(2, "Site name must be at least 2 characters"),
  supportEmail: z.string().email("Invalid email"),
  maintenanceMode: z.boolean()
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type PropertyInput = z.infer<typeof propertySchema>;
export type SearchInput = z.infer<typeof searchSchema>;
export type MessageInput = z.infer<typeof messageSchema>;
export type AppointmentInput = z.infer<typeof appointmentSchema>;
export type AppointmentUpdateInput = z.infer<typeof appointmentUpdateSchema>;
export type SiteSettingsInput = z.infer<typeof siteSettingsSchema>;
