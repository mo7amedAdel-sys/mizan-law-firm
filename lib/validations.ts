import { z } from 'zod'

const egyptPhoneRegex = /^(\+20|0)?1[0125][0-9]{8}$/

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'الاسم مطلوب').max(100),
  phone: z.string().trim().regex(egyptPhoneRegex, 'رقم الهاتف غير صحيح'),
  email: z.string().trim().email('البريد الإلكتروني غير صحيح'),
  serviceType: z.string().trim().max(100).optional(),
  message: z.string().trim().min(10, 'الرسالة قصيرة جدًا').max(2000),
  // Honeypot field: must stay empty. Bots that fill every field will trip this.
  website: z.string().max(0).optional().or(z.literal('')),
})
export type ContactInput = z.infer<typeof contactSchema>

export const consultationSchema = z.object({
  name: z.string({ required_error: 'الاسم مطلوب' }).trim().min(2, 'الاسم مطلوب').max(100),
  phone: z.string({ required_error: 'رقم الهاتف مطلوب' }).trim().regex(egyptPhoneRegex, 'رقم الهاتف غير صحيح'),
  email: z.string({ required_error: 'البريد الإلكتروني مطلوب' }).trim().email('البريد الإلكتروني غير صحيح'),
  service: z.string({ required_error: 'يرجى اختيار الخدمة' }).trim().min(1, 'يرجى اختيار الخدمة'),
  preferredDate: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || !Number.isNaN(Date.parse(v)), 'التاريخ المفضل غير صحيح'),
  preferredTime: z.string().trim().max(100, 'الوقت المفضل طويل جدًا').optional(),
  message: z.string().trim().max(2000, 'التفاصيل طويلة جدًا').optional(),
  website: z.string().max(0).optional().or(z.literal('')),
})
export type ConsultationInput = z.infer<typeof consultationSchema>

export const chatMessageSchema = z.object({
  sessionId: z.string().trim().min(1).optional(),
  message: z.string().trim().min(1).max(1500),
})

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8),
})
