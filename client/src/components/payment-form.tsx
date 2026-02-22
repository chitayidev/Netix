import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { useStkPush } from "@/hooks/use-payments";
import { stkPushRequestSchema } from "@shared/schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function PaymentForm() {
  const { mutate: initiatePush, isPending } = useStkPush();

  const form = useForm<z.infer<typeof stkPushRequestSchema>>({
    resolver: zodResolver(stkPushRequestSchema),
    defaultValues: {
      phoneNumber: "2547",
      amount: undefined as any,
    },
  });

  function onSubmit(values: z.infer<typeof stkPushRequestSchema>) {
    initiatePush(values, {
      onSuccess: () => {
        form.reset({ phoneNumber: values.phoneNumber, amount: undefined as any });
      },
    });
  }

  return (
    <div className="bg-white rounded-[2rem] shadow-sm p-8 flex flex-col items-center w-full">
      {/* Green Rounded Square Icon */}
      <div className="w-12 h-12 bg-[#4CAF50] rounded-xl mb-4 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-white rounded-sm" />
      </div>

      <h1 className="text-xl font-bold text-gray-900 mb-1">Paying: Netix Shop</h1>
      <p className="text-[10px] font-bold text-gray-400 tracking-[0.2em] mb-6">SECURE NFC PAYMENT</p>

      <div className="w-full h-[1px] bg-gray-100 mb-8" />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full">
          <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    placeholder="2547XXXXXXXX"
                    className="h-14 rounded-xl border-gray-200 bg-gray-50/50 text-base focus-visible:ring-primary/20"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="Enter amount"
                    className="h-14 rounded-xl border-gray-200 bg-gray-50/50 text-base focus-visible:ring-primary/20"
                    {...field}
                    onChange={(e) => field.onChange(e.target.valueAsNumber || e.target.value)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={isPending}
            className="w-full h-14 text-base font-bold rounded-xl bg-[#4CAF50] hover:bg-[#43a047] text-white shadow-none mt-4"
          >
            {isPending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              "PAY NOW"
            )}
          </Button>
        </form>
      </Form>

      <div className="mt-8 text-[10px] font-bold tracking-wider">
        <span className="text-gray-400">SECURED BY </span>
        <span className="text-[#4CAF50]">TAPTOPAY</span>
      </div>
    </div>
  );
}
