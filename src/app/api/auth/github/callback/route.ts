import { NextRequest, NextResponse } from 'next/server';
import passport from '@/lib/passport';

export async function GET(request: NextRequest) {
  return new Promise((resolve, reject) => {
    passport.authenticate('github', { failureRedirect: '/auth/login?error=github_auth_failed' })(
      request as any, 
      {} as any, 
      (err: any, user: any, info: any) => {
        if (err) {
          console.error('GitHub OAuth callback error:', err);
          resolve(NextResponse.redirect(new URL('/auth/login?error=github_auth_failed', request.url)));
          return;
        }
        
        if (!user) {
          resolve(NextResponse.redirect(new URL('/auth/login?error=github_auth_failed', request.url)));
          return;
        }

        // Successful authentication, redirect to dashboard
        // In a real app, you would set session/cookie here
        const redirectUrl = new URL('/dashboard', request.url);
        redirectUrl.searchParams.set('github_auth', 'success');
        resolve(NextResponse.redirect(redirectUrl));
      }
    );
  });
}