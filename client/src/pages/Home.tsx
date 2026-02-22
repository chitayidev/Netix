import { motion } from "framer-motion";
import { PaymentForm } from "@/components/payment-form";
import { TransactionsTable } from "@/components/transactions-table";
import { Shield, Zap, Activity } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-green-50/30 font-sans">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-border/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <div className="bg-primary text-white p-1.5 rounded-lg shadow-sm shadow-primary/20">
              <Zap className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight text-foreground">
              Pay<span className="text-primary">Stream</span>
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-primary" />
              Secured
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-start">
          
          {/* Left Column: Form */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="lg:col-span-5 xl:col-span-4"
          >
            <div className="mb-8">
              <h1 className="text-4xl sm:text-5xl font-display font-bold text-foreground leading-tight">
                Instant STK Push
              </h1>
              <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
                Experience seamless checkout with direct M-Pesa prompts sent to your mobile device instantly.
              </p>
            </div>
            <PaymentForm />
          </motion.div>

          {/* Right Column: Transactions */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            className="lg:col-span-7 xl:col-span-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
                <Activity className="w-6 h-6 text-primary" />
                Live Transactions
              </h2>
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground bg-white px-3 py-1.5 rounded-full border border-border shadow-sm">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
                </span>
                Auto-updating
              </div>
            </div>
            
            <TransactionsTable />
            
          </motion.div>
        </div>
      </main>
      
      {/* Decorative background blobs */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-[120px]" />
      </div>
    </div>
  );
}
