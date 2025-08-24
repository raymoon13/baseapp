import { defineAction } from 'astro:actions';
import { z } from 'astro:schema';
import { supabase } from '../lib/supabase';

export const server = {
    login: defineAction({
        accept: 'form',
        // Define your action schema here
        input: z.object({
            email: z.string().email(),
            password: z.string().min(8).max(100),
        }),
        async handler(input, { cookies }) {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: input.email,
                password: input.password,
            });

            if (error) {
                return { success: false, message: error.message };
            }

            const { access_token, refresh_token } = data.session;
            cookies.set("sb-access-token", access_token, {
                path: "/",
            });
            cookies.set("sb-refresh-token", refresh_token, {
                path: "/",
            });
            return { success: true, message: "Login successful!" };
        },
    }),
    logout: defineAction({
        async handler(_, { cookies }) {
            const { error } = await supabase.auth.signOut();
            if (error !== null) {
                return { success: false, message: error.message };
            } else {
                cookies.delete("sb-access-token", {path: "/"});
                cookies.delete("sb-refresh-token", {path: "/"});
                return { success: true, message: "Logout successful!" };
            }
        },
    }),
};