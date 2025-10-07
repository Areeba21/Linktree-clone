import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/database';
import User from '@/models/User';
import Link from '@/models/Link';
import { validateRequest, usernameSchema } from '@/lib/validation';
import { asyncHandler, createError } from '@/lib/errors';
import { rateLimits, corsHandler, setSecurityHeaders } from '@/lib/security';

export const GET = asyncHandler(async (
  request: NextRequest,
  { params }: { params: { username: string } }
) => {
  // Handle CORS
  const corsResponse = corsHandler(request);
  if (corsResponse) return corsResponse;

  // Rate limiting
  const rateLimitResponse = rateLimits.publicApi(request);
  if (rateLimitResponse) return rateLimitResponse;

  await connectDB();
  
  // Validate username parameter
  const validation = validateRequest(usernameSchema, { username: params.username });
  if (!validation.success) {
    throw createError.validation('Invalid username format', validation.errors);
  }

  const { username } = validation.data!;

  const user = await User.findOne({ username })
    .select('username display_name bio created_at');
  
  if (!user) {
    throw createError.notFound('User');
  }

  // Get currently active links
  const links = await Link.find({
    user_id: user._id,
    is_active: true
  })
    .select('title url order_index description thumbnail')
    .sort({ order_index: 1 })
    .limit(50); // Prevent excessive data

  const response = NextResponse.json({
    success: true,
    profile: {
      username: user.username,
      display_name: user.display_name,
      bio: user.bio || '',
      member_since: user.created_at,
      total_links: links.length,
      links: links.map(link => ({
        id: link._id,
        title: link.title,
        url: link.url,
        description: link.description,
        thumbnail: link.thumbnail,
        order_index: link.order_index
      }))
    }
  });

  return setSecurityHeaders(response);
});