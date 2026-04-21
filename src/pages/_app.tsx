import Layout from "@/components/Layout";
import { validateEnv } from "@/lib/validateEnv";
import "@/styles/globals.css";
import type { AppProps } from "next/app";

// Validate required environment variables at startup.
// Throws with a clear message if anything is missing or insecure.
validateEnv();

export default function App({ Component, pageProps }: AppProps) {
  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  );
}
