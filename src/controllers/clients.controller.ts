import { Request, Response } from "express";
import { prisma } from "../db/client";
import { auth } from "../lib/auth";
import { clientSchema } from "../schemas/client.schema";

// Fonction utilitaire pour convertir les headers Express en Headers standard (Fetch API)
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

// Récupérer les clients de l'utilisateur connecté
export const getClients = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const clients = await prisma.client.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });
    res.json(clients);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// Créer un client
export const createClient = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const parsed = clientSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
    }

    const client = await prisma.client.create({
      data: {
        ...parsed.data,
        userId: session.user.id,
      },
    });
    res.status(201).json(client);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// Modifier un client
export const updateClient = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const id = req.params.id as string; // <-- Correction ici
    const parsed = clientSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
    }

    const client = await prisma.client.update({
      where: { id, userId: session.user.id },
      data: parsed.data,
    });
    res.json(client);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// Supprimer un client
export const deleteClient = async (req: Request, res: Response) => {
  try {
    const session = await auth.api.getSession({ headers: getHeaders(req) });
    if (!session) return res.status(401).json({ error: "Non autorisé" });

    const id = req.params.id as string; // <-- Correction ici
    await prisma.client.delete({
      where: { id, userId: session.user.id },
    });
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
};