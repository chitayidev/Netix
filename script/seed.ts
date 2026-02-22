import { db } from "../server/db";
import { transactions } from "../shared/schema";

async function main() {
  console.log("Seeding database...");
  await db.insert(transactions).values([
    {
      phoneNumber: "254712345678",
      amount: 1500,
      merchantRequestId: "req_1",
      checkoutRequestId: "chk_1",
      status: "success",
      resultDesc: "The service request is processed successfully.",
      receiptNumber: "R3C31PT1",
    },
    {
      phoneNumber: "254722000000",
      amount: 500,
      merchantRequestId: "req_2",
      checkoutRequestId: "chk_2",
      status: "pending",
      resultDesc: "Waiting for user to enter PIN...",
    },
    {
      phoneNumber: "254799888777",
      amount: 200,
      merchantRequestId: "req_3",
      checkoutRequestId: "chk_3",
      status: "failed",
      resultDesc: "The user canceled the request.",
    }
  ]);
  console.log("Seeded successfully");
  process.exit(0);
}
main().catch(err => {
  console.error(err);
  process.exit(1);
});
