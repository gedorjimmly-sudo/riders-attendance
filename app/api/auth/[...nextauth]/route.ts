import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

// Build the handler per request: constructing `authOptions`' secret reads the
// service input, which does not exist while `next build` imports this module.
function makeHandler() {
  return NextAuth(authOptions);
}

export async function GET(...args: Parameters<ReturnType<typeof makeHandler>>) {
  return makeHandler()(...args);
}

export async function POST(...args: Parameters<ReturnType<typeof makeHandler>>) {
  return makeHandler()(...args);
}
