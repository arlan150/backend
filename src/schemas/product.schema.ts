import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(1, "Le nom est requis"),
  description: z.string().min(1, "La description est requise"),
  price: z.coerce.number().min(0, "Le prix doit être un nombre positif"), // coerce permet de transformer le string du formulaire en number
  category: z.string().min(1, "La catégorie est requise"),
});

export type ProductSchema = z.infer<typeof productSchema>;