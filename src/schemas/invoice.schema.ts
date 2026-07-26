import { z } from "zod";

export const invoiceSchema = z.object({
  clientId: z.string().min(1, "Le client est requis"),
  issueDate: z.string().or(z.date()), // Géré par le frontend
  dueDate: z.string().or(z.date()),
  status:  z.enum(["brouillon", "en_attente", "payee", "en_retard"]).default("brouillon"),
  taxRate: z.number().min(0),
  notes: z.string().optional().nullable(),
  terms: z.string().optional().nullable(),
  items: z.array(
    z.object({
      description: z.string().min(1, "Description requise"),
      quantity: z.number().min(1, "Qté doit être > 0"),
      price: z.number().min(0, "Prix doit être > 0"),
    })
  ).min(1, "Au moins un article est requis"),
});

export type InvoiceSchema = z.infer<typeof invoiceSchema>;