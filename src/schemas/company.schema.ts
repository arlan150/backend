import { z } from "zod";

export const companySchema = z.object({
  name: z.string().min(1, "Le nom est requis"),
  address: z.string().min(1, "L'adresse est requise"),
  email: z.string().email("L'email est invalide").min(1, "L'email est requis"),
  phone: z.string().min(1, "Le téléphone est requis"),
});

export type CompanySchema = z.infer<typeof companySchema>;