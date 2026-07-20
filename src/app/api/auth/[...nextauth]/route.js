import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { prisma } from "../../../../lib/prisma"; // Adjust path if necessary

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text", placeholder: "email@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        try {
          const user = await prisma.users.findUnique({
            where: { email: credentials.email },
            select: { 
              id: true, email: true, avatar: true, name: true, password: true, role: true, company_id: true,
              companies: { select: { name: true } }
            }
          });

          if (!user) {
            console.log("❌ User not found");
            return null;
          }

          const isPasswordValid = await bcrypt.compare(credentials.password, user.password);
          if (!isPasswordValid) {
            console.log("❌ Invalid password");
            return null;
          }

          // Return minimal info - never return password!
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            avatar: user.avatar,
            company_id: user.company_id,
            company_name: user.companies?.name,
          };
        } catch (error) {
          console.error("🔴 Error in authorize():", error);
          return null;
        }
      },
    }),
  ],

  pages: {
    signIn: "/login",
  },

  session: {
    strategy: "jwt",
    maxAge: 30 * 60, // 30 minutes session expiration
    updateAge: 5 * 60, // refresh session every 5 minutes
  },

  jwt: {
    secret: process.env.NEXTAUTH_SECRET,
    maxAge: 30 * 60,
  },

  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google') {
        try {
          const existingUser = await prisma.users.findUnique({
            where: { email: user.email },
            include: { companies: { select: { name: true } } }
          });
          
          if (!existingUser) {
            const newUser = await prisma.users.create({
              data: {
                email: user.email,
                name: user.name,
                avatar: user.image || 'avatar/default-avatar.png',
                password: '', // OAuth users do not have a password
                role: 'admin',
                email_verified_at: new Date()
              }
            });
            user.id = newUser.id;
            user.role = newUser.role;
            user.company_id = newUser.company_id;
          } else {
            let role = existingUser.role;
            
            // If they previously signed in with Google but abandoned the setup (old bug), 
            // they will be an 'employee' with no company. Upgrade them to 'admin' unconditionally 
            // because legitimate invited employees ALWAYS have a company_id.
            if (!existingUser.company_id && role !== 'admin') {
              role = 'admin';
              await prisma.users.update({
                where: { id: existingUser.id },
                data: { role: 'admin' }
              });
            }

            user.id = existingUser.id;
            user.role = role;
            user.avatar = existingUser.avatar;
            user.company_id = existingUser.company_id;
            user.company_name = existingUser.companies?.name;
          }
          return true;
        } catch (error) {
          console.error("Error creating Google user:", error);
          return false;
        }
      }
      return true; // Return true for Credentials login
    },
    async jwt({ token, user, account, trigger, session }) {
      if (trigger === "update" && session) {
        if (session.company_id) {
          token.company_id = session.company_id;
        }
        if (session.company_name) {
          token.company_name = session.company_name;
        }
      }

      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.role = user.role;
        // if signed in via google, user.image might be present
        token.avatar = user.avatar || user.image; 
        token.company_id = user.company_id;
        token.company_name = user.company_name;
      }
      return token;
    },

    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.id;
        session.user.email = token.email;
        session.user.role = token.role;
        session.user.avatar = token.avatar; 
        session.user.company_id = token.company_id;
        session.user.company_name = token.company_name;
      }
      return session;
    },

    async redirect({ url, baseUrl }) {
      if (url.startsWith(baseUrl)) return url;
      if (url.startsWith("/")) return baseUrl + url;
      return baseUrl;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === "development",
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
