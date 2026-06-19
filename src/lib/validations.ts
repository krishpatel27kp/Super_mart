import { z } from 'zod';

export const orderFormSchema = z.object({
  productId: z.string().min(1, 'Product selection is required'),
  capacity: z.string().min(1, 'Capacity selection is required'),
  quantity: z.number().min(50, 'Minimum order quantity is 50'),
  designId: z.string().min(1, 'Design selection is required'),
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Valid phone number is required'),
  whatsappNumber: z.string().min(10, 'Valid WhatsApp number is required'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  addressLine: z.string().min(5, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().min(5, 'Valid pincode is required'),
  productName: z.string().optional(),
  designName: z.string().optional(),
  notes: z.string().optional(),
});

export type OrderFormValues = z.infer<typeof orderFormSchema>;
