import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Smartphone, Receipt, ShieldCheck } from "lucide-react";
import { useStkPush } from "@/hooks/use-payments";
import { stkPushRequestSchema } from "@shared/schema";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function PaymentForm() {
  const { mutate: initiatePush, isPending } = useStkPush();

  const form = useForm<z.infer<typeof stkPushRequestSchema>>({
    resolver: zodResolver(stkPushRequestSchema),
    defaultValues: {
      phoneNumber: "254",
      amount: 10,
    },
  });

  function onSubmit(values: z.infer<typeof stkPushRequestSchema>) {
    initiatePush(values, {
      onSuccess: () => {
        form.reset({ ...values, amount: 10 }); // Keep phone number, reset amount
      },
    });
  }

  return (
    <div className="glass-card rounded-3xl p-6 sm:p-8 relative overflow-hidden">
      {/* Decorative gradient orb */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      
      <div className="mb-8">
        <h2 className="text-2xl font-display text-foreground flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-primary" />
          Secure Checkout
        </h2>
        <p className="text-muted-foreground mt-2 text-sm">
          Enter your M-Pesa number and the amount to pay. A prompt will be sent to your phone.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 relative z-10">
          <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground/80 font-medium">M-Pesa Number</FormLabel>
                <FormControl>
                  <div className="relative flex items-center">
                    <Smartphone className="absolute left-4 w-5 h-5 text-muted-foreground" />
                    <Input
                      placeholder="254712345678"
                      className="pl-12 py-6 text-lg rounded-xl border-border/50 focus-visible:ring-primary/20 bg-white/50"
                      {...field}
                    />
                  </div>
                </FormControl>
                <FormDescription className="text-xs">
                  Format: 254 followed by 9 digits
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground/80 font-medium">Amount (KES)</FormLabel>
                <FormControl>
                  <div className="relative flex items-center">
                    <Receipt className="absolute left-4 w-5 h-5 text-muted-foreground" />
                    <Input
                      type="number"
                      placeholder="1000"
                      className="pl-12 py-6 text-lg rounded-xl border-border/50 focus-visible:ring-primary/20 bg-white/50"
                      {...field}
                      onChange={(e) => field.onChange(e.target.valueAsNumber || e.target.value)}
                    />
                  </div>
                </FormControl>
                <FormDescription className="text-xs">
                  Minimum amount is 1 KES
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={isPending}
            className="w-full py-6 text-lg rounded-xl shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all hover:-translate-y-0.5 active:translate-y-0 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing...
              </>
            ) : (
              "Pay with M-Pesa"
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}
