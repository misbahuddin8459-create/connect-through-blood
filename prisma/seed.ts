import {BloodGroup, PrismaClient, RequestStatus, UrgencyLevel} from '@prisma/client';

const prisma = new PrismaClient();

async function seed(): Promise<void> {
  const existingRequests = await prisma.bloodRequest.count();
  if (existingRequests > 0) {
    console.log('Database already seeded; skipping.');
    return;
  }

  const donors = await Promise.all([
    prisma.donor.create({
      data: {
        fullName: 'Aarav Kulkarni',
        bloodGroup: BloodGroup.O_NEG,
        city: 'Mumbai',
        contactPhone: '+91 98201 44120',
        contactEmail: 'aarav.k@example.org',
        age: 29,
        weightKg: 72,
        lastDonationDate: new Date('2026-07-10T09:00:00Z'),
        available: true,
        verifiedPledge: true,
        notes: 'Universal donor; available evenings and emergency nights near Dadar.',
      },
    }),
    prisma.donor.create({
      data: {
        fullName: 'Meera Nair',
        bloodGroup: BloodGroup.A_POS,
        city: 'Bengaluru',
        contactPhone: '+91 98450 22319',
        contactEmail: 'meera.nair@example.org',
        age: 31,
        weightKg: 61,
        lastDonationDate: new Date('2026-06-15T10:00:00Z'),
        available: true,
        verifiedPledge: true,
        notes: 'Regular voluntary donor; happy to coordinate directly at hospital.',
      },
    }),
    prisma.donor.create({
      data: {
        fullName: 'Rohan Deshmukh',
        bloodGroup: BloodGroup.B_NEG,
        city: 'Pune',
        contactPhone: '+91 97654 11890',
        contactEmail: 'rohan.d@example.org',
        age: 26,
        weightKg: 68,
        lastDonationDate: null,
        available: true,
        verifiedPledge: true,
        notes: 'First-time eligible donor; flexible hours across Pune.',
      },
    }),
    prisma.donor.create({
      data: {
        fullName: 'Sana Siddiqui',
        bloodGroup: BloodGroup.AB_POS,
        city: 'Delhi',
        contactPhone: '+91 98112 77341',
        contactEmail: 'sana.s@example.org',
        age: 34,
        weightKg: 65,
        lastDonationDate: new Date('2026-08-01T11:30:00Z'),
        available: true,
        verifiedPledge: true,
        notes: 'Available for plasma or whole-blood coordination in South Delhi.',
      },
    }),
    prisma.donor.create({
      data: {
        fullName: 'Vikramjit Singh',
        bloodGroup: BloodGroup.O_POS,
        city: 'Hyderabad',
        contactPhone: '+91 99081 66402',
        contactEmail: 'vikram.s@example.org',
        age: 28,
        weightKg: 76,
        lastDonationDate: new Date('2026-10-20T14:00:00Z'),
        available: false,
        verifiedPledge: true,
        notes: 'Currently in 90-day post-donation recovery cooldown.',
      },
    }),
    prisma.donor.create({
      data: {
        fullName: 'Ananya Chatterjee',
        bloodGroup: BloodGroup.A_NEG,
        city: 'Kolkata',
        contactPhone: '+91 98300 51924',
        contactEmail: 'ananya.c@example.org',
        age: 27,
        weightKg: 58,
        lastDonationDate: new Date('2026-05-22T08:45:00Z'),
        available: true,
        verifiedPledge: true,
        notes: 'Can travel within central Kolkata within 45 minutes.',
      },
    }),
  ]);

  const requests = await Promise.all([
    prisma.bloodRequest.create({
      data: {
        patientName: 'Kavita Sharma',
        requesterName: 'Nikhil Sharma (Son)',
        bloodGroup: BloodGroup.O_NEG,
        unitsNeeded: 2,
        urgency: UrgencyLevel.CRITICAL,
        hospitalName: 'KEM Hospital, Parel',
        city: 'Mumbai',
        contactPhone: '+91 98204 90011',
        contactEmail: 'nikhil.sharma@example.org',
        notes: 'Scheduled emergency cardiac surgery tomorrow at 07:00 AM. Direct voluntary donors needed.',
        consentPublic: true,
        status: RequestStatus.OPEN,
      },
    }),
    prisma.bloodRequest.create({
      data: {
        patientName: 'Imran Qureshi',
        requesterName: 'Farah Qureshi (Sister)',
        bloodGroup: BloodGroup.B_NEG,
        unitsNeeded: 1,
        urgency: UrgencyLevel.CRITICAL,
        hospitalName: 'Ruby Hall Clinic',
        city: 'Pune',
        contactPhone: '+91 98220 31562',
        contactEmail: 'farah.q@example.org',
        notes: 'Urgent post-trauma transfusion required in ICU Wing B.',
        consentPublic: true,
        status: RequestStatus.OPEN,
      },
    }),
    prisma.bloodRequest.create({
      data: {
        patientName: 'Baby Diya Rao',
        requesterName: 'Prakash Rao (Father)',
        bloodGroup: BloodGroup.A_POS,
        unitsNeeded: 2,
        urgency: UrgencyLevel.URGENT,
        hospitalName: 'Manipal Hospital, Old Airport Rd',
        city: 'Bengaluru',
        contactPhone: '+91 99800 44781',
        contactEmail: 'prakash.rao@example.org',
        notes: 'Pediatric surgery support; looking for direct replacement or voluntary donors.',
        consentPublic: true,
        status: RequestStatus.MATCHED,
      },
    }),
    prisma.bloodRequest.create({
      data: {
        patientName: 'Harish Malhotra',
        requesterName: 'Priya Malhotra (Wife)',
        bloodGroup: BloodGroup.AB_NEG,
        unitsNeeded: 1,
        urgency: UrgencyLevel.URGENT,
        hospitalName: 'AIIMS Trauma Centre',
        city: 'Delhi',
        contactPhone: '+91 98101 88210',
        contactEmail: 'priya.m@example.org',
        notes: 'Rare AB- unit needed within 24 hours; hospital blood bank out of stock.',
        consentPublic: true,
        status: RequestStatus.OPEN,
      },
    }),
    prisma.bloodRequest.create({
      data: {
        patientName: 'Subhashree Sen',
        requesterName: 'Arjun Sen (Brother)',
        bloodGroup: BloodGroup.A_NEG,
        unitsNeeded: 1,
        urgency: UrgencyLevel.STANDARD,
        hospitalName: 'Apollo Multispeciality Hospital',
        city: 'Kolkata',
        contactPhone: '+91 98311 72049',
        contactEmail: 'arjun.sen@example.org',
        notes: 'Thalassemia routine transfusion support scheduled this Friday.',
        consentPublic: true,
        status: RequestStatus.FULFILLED,
      },
    }),
  ]);

  if (requests[2] && donors[1]) {
    await prisma.matchResponse.create({
      data: {
        requestId: requests[2].id,
        donorId: donors[1].id,
        responderName: donors[1].fullName,
        responderPhone: donors[1].contactPhone,
        message: 'Confirmed availability to arrive at Manipal Hospital by 10:30 AM.',
      },
    });
  }

  console.log(`Seeded ${donors.length} donors and ${requests.length} blood requests.`);
}

seed()
  .catch((error: unknown) => {
    console.error('Error seeding database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
