import { z } from "zod";

const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use uma data valida no formato AAAA-MM-DD.");

export const workspaceSchema = z.object({
  name: z.string().trim().min(3).max(80),
  baseCurrency: z.string().trim().length(3).default("BRL"),
});

export const accountSchema = z.object({
  name: z.string().trim().min(2).max(60),
  institution: z.string().trim().max(60).optional(),
  type: z.enum(["CHECKING", "SAVINGS", "CREDIT_CARD", "INVESTMENT", "CASH", "LOAN"]),
  currency: z.string().trim().length(3).default("BRL"),
  initialBalance: z.coerce.number().min(0),
});

export const transactionSchema = z.object({
  accountId: z.string().trim().min(1),
  category: z.string().trim().min(1),
  type: z.enum(["expense", "income", "transfer"]),
  description: z.string().trim().min(3).max(120),
  amount: z.coerce.number().positive(),
  occurredOn: isoDateSchema,
  status: z.enum(["planned", "cleared"]).default("cleared"),
  merchant: z.string().trim().max(80).default("Manual"),
  note: z.string().trim().max(160).optional(),
});

export const budgetSchema = z.object({
  name: z.string().trim().min(2).max(60),
  period: z.enum(["MONTHLY", "QUARTERLY", "YEARLY", "CUSTOM"]),
  amountTarget: z.coerce.number().positive(),
});

export const goalSchema = z.object({
  name: z.string().trim().min(2).max(60),
  targetAmount: z.coerce.number().positive(),
  currentAmount: z.coerce.number().min(0).default(0),
  targetDate: isoDateSchema.optional(),
});

export const recurringCommitmentSchema = z
  .object({
    id: z.string().trim().optional(),
    name: z.string().trim().min(2).max(80),
    description: z.string().trim().min(3).max(160),
    merchant: z.string().trim().min(2).max(80),
    amount: z.coerce.number().positive(),
    kind: z.enum([
      "fixed-expense",
      "subscription",
      "periodic-charge",
      "tax",
      "utility",
      "service",
    ]),
    category: z.string().trim().min(1),
    categoryId: z.string().trim().optional(),
    accountId: z.string().trim().min(1),
    cardId: z.string().trim().optional(),
    paymentMode: z.enum(["automatic", "manual"]),
    frequency: z.enum(["monthly", "quarterly", "semiannual", "annual", "custom"]),
    intervalMonths: z.coerce.number().int().min(1).max(24).optional(),
    startDate: isoDateSchema,
    dueDay: z.coerce.number().int().min(1).max(31),
    endType: z.enum(["indefinite", "until-date", "after-occurrences"]),
    endDate: isoDateSchema.optional(),
    maxOccurrences: z.coerce.number().int().min(1).max(240).optional(),
    status: z.enum(["active", "paused", "closed", "completed"]).default("active"),
    reminderDaysBefore: z.coerce.number().int().min(0).max(45).default(7),
    notes: z.string().trim().max(240).optional(),
  })
  .superRefine((value, context) => {
    if (value.frequency === "custom" && !value.intervalMonths) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Defina o intervalo em meses para um compromisso com frequencia personalizada.",
        path: ["intervalMonths"],
      });
    }

    if (value.endType === "until-date" && !value.endDate) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Informe a data final para compromissos com prazo determinado.",
        path: ["endDate"],
      });
    }

    if (value.endType === "after-occurrences" && !value.maxOccurrences) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Informe a quantidade maxima de ocorrencias.",
        path: ["maxOccurrences"],
      });
    }
  });
