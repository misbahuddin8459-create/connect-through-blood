import {FindBloodDirectory} from '@/components/FindBloodDirectory';
import {prisma} from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function FindBloodPage() {
  const [requests, donors] = await Promise.all([
    prisma.bloodRequest.findMany({
      include: {
        matches: {
          select: {
            id: true,
            responderName: true,
            message: true,
          },
          orderBy: {createdAt: 'desc'},
        },
      },
      orderBy: [{createdAt: 'desc'}],
    }),
    prisma.donor.findMany({
      orderBy: [{available: 'desc'}, {createdAt: 'desc'}],
    }),
  ]);

  return (
    <FindBloodDirectory
      initialRequests={requests}
      initialDonors={donors}
    />
  );
}
