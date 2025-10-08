// src/hooks/useSignup.ts
'use client';
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from 'next/navigation';
import { signup } from "@/api/authApi";
import { toast } from "react-toastify";

export const useSignup = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: signup,
    onSuccess: (data) => {
      localStorage.setItem("auth", JSON.stringify(data));
      queryClient.setQueryData(["auth"], data);
      toast.success("Signed up successfully! Please log in.");
      router.push("/");
    },
    onError: (error) => {
      console.error("Signup error:", error);
    },
  });
};
