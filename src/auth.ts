// Login con Google (Auth.js). Solo entra quien sea el titular (TITULAR_EMAIL)
// o esté dado de alta y activo en la tabla Admin. La sesión es un token firmado
// (sin tabla de sesiones); los permisos se leen de la base en cada visita.
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { buscarAdmin } from "@/lib/admin";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/admin/ingresar", error: "/admin/ingresar" },
  callbacks: {
    async signIn({ profile }) {
      if (!profile?.email || profile.email_verified !== true) return false;
      return (await buscarAdmin(profile.email)) !== null;
    },
  },
});
