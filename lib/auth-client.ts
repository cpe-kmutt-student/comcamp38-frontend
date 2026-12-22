import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:3001",
  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: ["user", "admin", "staff", "academic", "regis"],
          required: false,
          input: false,
        },
      },
    }),
  ],
});
