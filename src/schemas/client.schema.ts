import { z } from "zod";

export const clientSchema = z.object({
  name: z.string().min(1, "Le nom est requis"),
  phone: z.string().min(1, "Le numéro de téléphone est requis"),
});

export type ClientSchema = z.infer<typeof clientSchema>;