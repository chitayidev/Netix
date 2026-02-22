import { motion } from "framer-motion";
import { PaymentForm } from "@/components/payment-form";
import { TransactionsTable } from "@/components/transactions-table";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <PaymentForm />
        
        <div className="mt-8 w-full">
          <h2 className="text-xl font-bold mb-4 px-2">Recent Transactions</h2>
          <TransactionsTable />
        </div>
      </motion.div>
    </div>
  );
}
