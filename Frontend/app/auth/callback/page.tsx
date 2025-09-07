// /app/auth/callback/page.tsx
"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { Suspense } from "react";

function CallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      toast({
        title: "Authentication Error",
        description: "No authentication token received",
        variant: "destructive",
      });
      router.push("/");
      return;
    }

    // Fetch user data from token
    const fetchUserData = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to get user data");
        }

        localStorage.setItem("authToken", token);

        router.push("/dashboard");
      } catch (error) {
        console.error("Error fetching user data:", error);
        toast({
          title: "Authentication Error",
          description: "Failed to get user information",
          variant: "destructive",
        });
        router.push("/");
      }
    };

    fetchUserData();
  }, [searchParams, router, toast]);

  return null; // No UI needed since this is a redirect page
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CallbackContent />
    </Suspense>
  );
}

export const dynamic = "force-dynamic";
