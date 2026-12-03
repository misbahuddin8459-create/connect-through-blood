import {z} from 'zod';
import {ALL_BLOOD_GROUPS} from '@/lib/blood';

export const bloodGroupSchema = z.enum(ALL_BLOOD_GROUPS);
export const urgencyLevelSchema = z.enum(['CRITICAL', 'URGENT', 'STANDARD']);
export const requestStatusSchema = z.enum(['OPEN', 'MATCHED', 'FULFILLED']);

export const createRequestSchema = z.object({
  patientName: z.string().trim().min(2, 'Patient name is required').max(120),
  requesterName: z.string().trim().min(2, 'Requester name is required').max(120),
  bloodGroup: bloodGroupSchema,
  unitsNeeded: z.coerce.number().int().min(1).max(12),
  urgency: urgencyLevelSchema.default('URGENT'),
  hospitalName: z.string().trim().min(2, 'Hospital name is required').max(160),
  city: z.string().trim().min(2, 'City is required').max(80),
  contactPhone: z.string().trim().min(7, 'Valid phone number is required').max(30),
  contactEmail: z.string().trim().email('Valid contact email is required'),
  notes: z.string().trim().max(500).optional().default(''),
  consentPublic: z.boolean().default(true),
});

export const updateRequestStatusSchema = z.object({
  status: requestStatusSchema,
});

export const createDonorSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  bloodGroup: bloodGroupSchema,
  city: z.string().trim().min(2, 'City is required').max(80),
  contactPhone: z.string().trim().min(7, 'Valid phone number is required').max(30),
  contactEmail: z.string().trim().email('Valid email is required'),
  age: z.coerce.number().int().min(18, 'Must be at least 18').max(65, 'Must be 65 or under'),
  weightKg: z.coerce.number().int().min(50, 'Minimum weight is 50 kg').max(220),
  lastDonationDate: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((val) => (val ? val : null)),
  available: z.boolean().default(true),
  verifiedPledge: z
    .boolean()
    .refine((val) => val === true, 'Voluntary zero-fee pledge is required'),
  notes: z.string().trim().max(400).optional().default(''),
});

export const updateDonorSchema = z.object({
  available: z.boolean(),
});

export const createMatchSchema = z.object({
  requestId: z.string().trim().min(1, 'Request ID is required'),
  donorId: z.string().trim().optional().nullable(),
  responderName: z.string().trim().min(2, 'Your name is required').max(120),
  responderPhone: z.string().trim().min(7, 'Valid phone number is required').max(30),
  message: z.string().trim().max(400).optional().default(''),
});

export const chatMessageSchema = z.object({
  message: z.string().trim().min(1, 'Message cannot be empty').max(1000),
  currentPath: z.string().trim().max(120).optional().default('/'),
});
