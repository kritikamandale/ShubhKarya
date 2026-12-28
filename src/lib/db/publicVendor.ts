import { cache } from 'react';
import { eq, and, desc, isNull } from 'drizzle-orm';
import { db, vendors, vendorReviews, users } from '@/lib/db';

export const publicVendor = cache(async (vendorId: string) => {
  const isUuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(vendorId);
  const condition = isUuid
    ? eq(vendors.id, vendorId)
    : eq(vendors.slug, vendorId);


    const [vendor] = await db
      .select()
      .from(vendors)
      .where(and(condition, eq(vendors.isActive, true), isNull(vendors.deletedAt)));

    if (!vendor) {
      return null;
    }

    const reviews = await db
      .select({
        id:               vendorReviews.id,
        rating:           vendorReviews.rating,
        title:            vendorReviews.title,
        reviewText:       vendorReviews.reviewText,
        isVerifiedBooking:vendorReviews.isVerifiedBooking,
        vendorResponse:   vendorReviews.vendorResponse,
        createdAt:        vendorReviews.createdAt,
        reviewerName:     users.fullName,
        reviewerAvatar:   users.avatarUrl,
      })
      .from(vendorReviews)
      .leftJoin(users, eq(vendorReviews.reviewerId, users.id))
      .where(
        and(
          eq(vendorReviews.vendorId, vendor.id),
          eq(vendorReviews.isPublished, true),
        ),
      )
      .orderBy(desc(vendorReviews.createdAt))
      .limit(20);

    const metadataObj = (vendor.metadata ?? {}) as Record<string, unknown>;
    const { eventTypes, languages, serviceAreas, gallery } = metadataObj;
    const profile = {
      id: vendor.id, slug: vendor.slug, businessName: vendor.businessName,
      category: vendor.category, tagline: vendor.tagline, description: vendor.description,
      city: vendor.city, state: vendor.state, phone:vendor.phone, whatsapp:vendor.whatsapp,
      email:vendor.email, websiteUrl:vendor.websiteUrl, instagramUrl:vendor.instagramUrl,
      logoUrl:vendor.logoUrl, coverImageUrl:vendor.coverImageUrl, packages:vendor.packages, faq:vendor.faq,
      priceStartingFrom:vendor.priceStartingFrom, pricePerUnit:vendor.pricePerUnit, priceRangeMax:vendor.priceRangeMax,
      currency:vendor.currency, advanceRequiredPercent:vendor.advanceRequiredPercent,
      averageRating:vendor.averageRating, totalReviews:vendor.totalReviews, isVerified:vendor.isVerified,
      yearsExperience:vendor.yearsExperience, responseTimeHours:vendor.responseTimeHours,
      totalEventsDone:vendor.totalEventsDone, isFeatured:vendor.isFeatured, isActive:vendor.isActive,
      createdAt:vendor.createdAt, updatedAt:vendor.updatedAt,
    };
    return { vendor: { ...profile, metadata: { eventTypes, languages, serviceAreas, gallery } }, reviews };
});
