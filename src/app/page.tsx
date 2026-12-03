import {HomeShowcase} from '@/components/HomeShowcase';
import {prisma} from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [openRequests, availableDonors, confirmedMatches, urgentRequests] =
    await Promise.all([
      prisma.bloodRequest.count({where: {status: {in: ['OPEN', 'MATCHED']}}}),
      prisma.donor.count({where: {available: true}}),
      prisma.matchResponse.count(),
      prisma.bloodRequest.findMany({
        where: {status: {in: ['OPEN', 'MATCHED']}},
        select: {
          id: true,
          bloodGroup: true,
          city: true,
          hospitalName: true,
          urgency: true,
          unitsNeeded: true,
        },
        orderBy: [{urgency: 'asc'}, {createdAt: 'desc'}],
        take: 4,
      }),
    ]);

  return (
    <HomeShowcase
      stats={{
        openRequests,
        availableDonors,
        confirmedMatches,
        urgentRequests,
      }}
    />
  );
}
