import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type StkPushInput } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function usePayments() {
  return useQuery({
    queryKey: [api.payments.list.path],
    queryFn: async () => {
      const res = await fetch(api.payments.list.path, { credentials: "include" });
      if (!res.ok) {
        throw new Error("Failed to fetch transactions");
      }
      return api.payments.list.responses[200].parse(await res.json());
    },
    refetchInterval: 3000, // Poll every 3 seconds for status updates
  });
}

export function useStkPush() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: StkPushInput) => {
      const validated = api.payments.stkPush.input.parse(data);
      const res = await fetch(api.payments.stkPush.path, {
        method: api.payments.stkPush.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.payments.stkPush.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to initiate payment");
      }
      
      return api.payments.stkPush.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      toast({
        title: "Prompt Sent Successfully",
        description: data.message || "Please check your phone to complete the payment.",
        duration: 8000,
      });
      // Invalidate to immediately show the new pending transaction
      queryClient.invalidateQueries({ queryKey: [api.payments.list.path] });
    },
    onError: (error: Error) => {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
