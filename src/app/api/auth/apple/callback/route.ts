import { NextRequest, NextResponse } from 'next/server';
import passport from 'passport';

export async function GET(request: NextRequest) {
  return new Promise((resolve, reject) => {
    passport.authenticate('apple', { 
      failureRedirect: '/auth/login?error=apple_auth_failed',
      successRedirect: '/dashboard'
    })(request as any, {} as any, (err: any, user: any, info: any) => {
      if (err) {
        console.error('Apple OAuth callback error:', err);
        resolve(NextResponse.redirect('/auth/login?error=apple_auth_failed'));
        return;
      }
      
      if (!user) {
        resolve(NextResponse.redirect('/auth/login?error=apple_auth_failed'));
        return;
      }

      // Store user in session or create JWT token
      // For now, redirect to dashboard
      resolve(NextResponse.redirect('/dashboard'));
    });
  });
} 