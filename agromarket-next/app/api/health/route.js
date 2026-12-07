// Route Handler (BFF): проверяет, жив ли Next.js и доступен ли Express API
import { SERVER_API_URL } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET() {
  let backend = 'unavailable';
  try {
    const res = await fetch(`${SERVER_API_URL}/health`, { cache: 'no-store' });
    backend = res.ok ? (await res.json()).status : `error ${res.status}`;
  } catch {
    backend = 'unavailable';
  }
  return Response.json({ next: 'ok', backend });
}
