import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// This line forces the route to be dynamic, which is correct.
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');

  if (code) {
    // THIS IS THE CORRECT PATTERN
    // We pass the imported 'cookies' function directly.
    const supabase = createRouteHandlerClient({ cookies });
    
    await supabase.auth.exchangeCodeForSession(code);
  }

  // Finally, send the user back to the home page.
  return NextResponse.redirect(requestUrl.origin);
}