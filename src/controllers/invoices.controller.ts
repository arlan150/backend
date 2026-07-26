import { Request, Response } from "express";
import { prisma } from "../db/client";
import { auth } from "../lib/auth";
import { invoiceSchema } from "../schemas/invoice.schema";

const getHeaders = (req: Request): Headers => {
  const headers = new Headers();
  Object.entries(req.headers).forEach(([key, value]) => {
    if (value) {
      if (Array.isArray(value)) {
        value.forEach((v) => headers.append(key, v));
      } else {
        headers.set(key, value);
      }
    }
  });
  return headers;
};

// Générer le numéro de facture (ex: INV-2026-001)
// Générer le numéro de facture (ex: INV-2024-A1B2C3)
const generateInvoiceNumber = () => {
  const year = new Date().getFullYear();
  const randomStr = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `INV-${year}-${randomStr}`;
};
// Récupérer les factures
export const getInvoices = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const invoices = await prisma.invoice.findMany({
      where: { userId: session.user.id },
      include: { client: true, items: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// Créer une facture
export const createInvoice = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const parsed = invoiceSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
    }

    const { items, taxRate, ...invoiceData } = parsed.data;

    // Récupérer l'entreprise de l'utilisateur
    const company = await prisma.company.findUnique({ where: { userId: session.user.id } });
    if (!company) return res.status(400).json({ error: "Vous devez créer votre entreprise d'abord" });

    // Calculs
    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
    const taxAmount = (subtotal * taxRate) / 100;
    const total = subtotal + taxAmount;

    const invoiceNumber =  generateInvoiceNumber();

    const invoice = await prisma.invoice.create({
      data: {
        ...invoiceData,
        invoiceNumber,
        issueDate: new Date(invoiceData.issueDate),
        dueDate: new Date(invoiceData.dueDate),
        subtotal,
        taxRate,
        taxAmount,
        total,
        userId: session.user.id,
        companyId: company.id,
        items: {
          create: items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            price: item.price,
            total: item.quantity * item.price,
          })),
        },
      },
      include: { items: true },
    });

    res.status(201).json(invoice);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// Supprimer une facture
export const deleteInvoice = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const id = req.params.id as string;
    await prisma.invoice.delete({
      where: { id, userId: session.user.id },
    });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// Récupérer une facture par son ID
export const getInvoiceById = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const id = req.params.id as string;
    const invoice = await prisma.invoice.findFirst({
      where: { id, userId: session.user.id },
      include: { 
        client: true, 
        items: true,
        company: true 
      },
    });

    if (!invoice) return res.status(404).json({ error: "Facture introuvable" });
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};


// Modifier une facture (ou juste son statut)
export const updateInvoice = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const id = req.params.id as string;

    // Si on essaie de mettre à jour uniquement le statut
    if (req.body.status && Object.keys(req.body).length === 1) {
      const validStatuses = ["brouillon", "en_attente", "payee", "en_retard"];
      if (!validStatuses.includes(req.body.status)) {
        return res.status(400).json({ error: "Statut invalide" });
      }

      const updated = await prisma.invoice.update({
        where: { id, userId: session.user.id },
        data: { status: req.body.status },
      });
      return res.json(updated);
    }

    // Sinon, validation complète (pour une modification complète de la facture)
    const parsed = invoiceSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
    }

    // ... garde le reste de ton code existant pour la modification complète
    const { items, taxRate, ...invoiceData } = parsed.data;
    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
    const taxAmount = (subtotal * taxRate) / 100;
    const total = subtotal + taxAmount;

    const invoice = await prisma.invoice.update({
      where: { id, userId: session.user.id },
      data: {
        ...invoiceData,
        issueDate: new Date(invoiceData.issueDate),
        dueDate: new Date(invoiceData.dueDate),
        subtotal,
        taxRate,
        taxAmount,
        total,
        items: {
          deleteMany: {}, // supprime les anciens articles
          create: items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            price: item.price,
            total: item.quantity * item.price,
          })),
        },
      },
      include: { items: true },
    });

    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};


