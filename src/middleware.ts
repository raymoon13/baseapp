import { defineMiddleware } from 'astro:middleware';
import { supabase } from './lib/supabase';

export const onRequest = defineMiddleware(async (context, next) => {
    const { request, cookies, url } = context;

    // Define which paths need authentication
    const protectedPaths = ['/dashboard', '/profile', '/admin'];

    // Check if current path needs authentication
    const needsAuth = protectedPaths.some(path => url.pathname.startsWith(path));
    

    // Skip auth check for public paths and static assets
    if (!needsAuth || url.pathname.startsWith('/api') || url.pathname.includes('.')) {
        return next();
    }


    const token = cookies.get("sb-access-token")?.value;

    if (needsAuth) {
        if (!token) {
            const params = new URLSearchParams({code: "E400"});
            return context.redirect("/?"+params);
        }

        try {
            const { data: { user }, error } = await supabase.auth.getUser(token);

            if (error || !user) {
                console.error("Auth error:", error?.message);
                // Clear invalid token
                cookies.delete("sb-access-token");
                return context.redirect("/");
            }

            // Set user in locals for protected routes
            context.locals.user = user;
            
        } catch (err) {
            console.error("Unexpected auth error:", err);
            return context.redirect("/");
        }

    }

    return next();
});