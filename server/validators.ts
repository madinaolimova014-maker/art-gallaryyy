import { z } from 'zod';

const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val.startsWith('/') ||
      val.startsWith('https://') ||
      val.startsWith('http://'),
    { message: 'URL must be relative or http(s)' }
  )
  .nullable()
  .optional();

const visualSchema = z
  .object({
    style: z.enum([
      'renaissance',
      'nocturne',
      'watergarden',
      'portrait',
      'cubism',
      'surrealism',
      'impressionism',
      'botanical',
      'landscape',
      'goldleaf',
      'baroque',
      'modern',
      'wave',
      'abstract',
    ]),
    palette: z.tuple([z.string(), z.string(), z.string(), z.string()]),
    motif: z
      .enum(['horizon', 'figure', 'floral', 'geometric', 'spiral', 'arch', 'waves', 'sun', 'still-life'])
      .optional(),
  })
  .optional();

export const registerDto = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(6).max(120),
});

export const loginDto = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(1).max(120),
});

export const claimAdminDto = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(8).max(120),
});

export const updateProfileDto = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  bio: z.string().trim().max(400).optional(),
});

export const updateRoleDto = z.object({
  role: z.enum(['VISITOR', 'USER', 'ADMIN']),
});

export const createArtistDto = z.object({
  name: z.string().trim().min(2).max(100),
  birthDate: z.string().trim().min(2).max(40),
  deathDate: z.string().trim().max(40).nullable().optional(),
  birthPlace: z.string().trim().min(2).max(120),
  deathPlace: z.string().trim().max(120).nullable().optional(),
  country: z.string().trim().min(2).max(80),
  movement: z.string().trim().min(2).max(80),
  period: z.string().trim().min(2).max(80),
  bio: z.string().trim().min(10).max(1200),
  quote: z.string().trim().max(300).optional(),
  portraitUrl: safeUrlSchema,
  featured: z.boolean().optional(),
  visual: visualSchema,
});

export const updateArtistDto = createArtistDto.partial();

export const createArtworkDto = z.object({
  title: z.string().trim().min(2).max(160),
  artistId: z.string().trim().min(1),
  year: z.number().int().min(500).max(2030),
  yearDisplay: z.string().trim().max(40).optional(),
  period: z.string().trim().min(2).max(80),
  movement: z.string().trim().min(2).max(80),
  country: z.string().trim().min(2).max(80),
  medium: z.string().trim().min(2).max(120),
  dimensions: z.string().trim().max(80).optional(),
  location: z.string().trim().min(2).max(140),
  description: z.string().trim().min(10).max(1500),
  historicalBackground: z.string().trim().max(1500).optional(),
  interestingFacts: z.array(z.string().trim().max(400)).max(10).optional(),
  quote: z.string().trim().max(300).optional(),
  imageUrl: safeUrlSchema,
  collectionIds: z.array(z.string().trim()).optional(),
  popular: z.boolean().optional(),
  isLatest: z.boolean().optional(),
  visual: visualSchema,
});

export const updateArtworkDto = createArtworkDto.partial();

export const createCollectionDto = z.object({
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(160).optional(),
  description: z.string().trim().min(10).max(1200),
  curatorialNote: z.string().trim().max(800).optional(),
  coverImageUrl: safeUrlSchema,
  artworkIds: z.array(z.string().trim()).optional(),
  featured: z.boolean().optional(),
  visual: visualSchema,
});

export const updateCollectionDto = createCollectionDto.partial();

export const createProductDto = z.object({
  title: z.string().trim().min(2).max(160),
  artistName: z.string().trim().min(2).max(120),
  category: z.enum(['Art Prints', 'Posters', 'Art Books', 'Selected Collections']),
  price: z.number().positive().max(100000),
  description: z.string().trim().min(5).max(1000),
  dimensions: z.string().trim().max(80).optional(),
  material: z.string().trim().max(120).optional(),
  stock: z.number().int().min(0).max(10000),
  imageUrl: safeUrlSchema,
  featured: z.boolean().optional(),
  visual: visualSchema,
});

export const updateProductDto = createProductDto.partial();

export const cartAddDto = z.object({
  productId: z.string().trim().min(1),
  quantity: z.number().int().min(1).max(50),
});

export const cartUpdateDto = z.object({
  quantity: z.number().int().min(0).max(50),
});

export const createOrderDto = z.object({
  shippingAddress: z.string().trim().min(6).max(300),
});

export const updateOrderStatusDto = z.object({
  status: z.enum(['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']),
});
