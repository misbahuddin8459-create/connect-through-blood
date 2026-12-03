import {CompatibilityHub} from '@/components/CompatibilityHub';
import {parseBloodGroupInput} from '@/lib/blood';

export default async function CompatibilityPage({
  searchParams,
}: {
  searchParams: Promise<{group?: string}>;
}) {
  const params = await searchParams;
  const parsed = params.group ? parseBloodGroupInput(params.group) : null;

  return <CompatibilityHub initialGroup={parsed ?? 'O_NEG'} />;
}
