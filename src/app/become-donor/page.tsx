import {BecomeDonorFlow} from '@/components/BecomeDonorFlow';
import {prisma} from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function BecomeDonorPage() {
  const donors = await prisma.donor.findMany({
    select: {
      id: true,
      fullName: true,
      bloodGroup: true,
      city: true,
      available: true,
    },
    orderBy: [{createdAt: 'desc'}],
    take: 10,
  });

  return <BecomeDonorFlow initialDonors={donors} />;
}
