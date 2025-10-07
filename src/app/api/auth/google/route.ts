import { NextRequest, NextResponse } from 'next/server';
import passport from '@/lib/passport';

export async function GET(request: NextRequest) {
  return new Promise((resolve, reject) => {
    passport.authenticate('google', { scope: ['profile', 'email'] })(request as any, {} as any, (err: any, user: any, info: any) => {
      if (err) {
        console.error('Google OAuth error:', err);
        resolve(NextResponse.json(
          { success: false, message: 'Authentication failed' },
          { status: 500 }
        ));
        return;
      }
      
      if (!user) {
        resolve(NextResponse.json(
          { success: false, message: 'Authentication failed' },
          { status: 401 }
        ));
        return;
      }

      resolve(NextResponse.json({
        success: true,
        user,
        message: 'Google authentication successful'
      }));
    });
  });
} 