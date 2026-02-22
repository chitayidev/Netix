import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

async function getMpesaToken(): Promise<string> {
  const consumerKey = process.env.MPESA_CONSUMER_KEY;
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
  const env = process.env.MPESA_ENVIRONMENT || 'sandbox';

  if (!consumerKey || !consumerSecret) {
    throw new Error("Missing M-Pesa API credentials (MPESA_CONSUMER_KEY or MPESA_CONSUMER_SECRET)");
  }

  const baseUrl = env === 'production' 
    ? 'https://api.safaricom.co.ke' 
    : 'https://sandbox.safaricom.co.ke';

  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
  
  const response = await fetch(`${baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: {
      Authorization: `Basic ${auth}`
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("M-Pesa Token Error:", errorText);
    throw new Error("Failed to get M-Pesa token");
  }

  const data = await response.json();
  return data.access_token;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.payments.list.path, async (req, res) => {
    try {
      const txs = await storage.getTransactions();
      res.json(txs);
    } catch (e) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.payments.stkPush.path, async (req, res) => {
    try {
      const input = api.payments.stkPush.input.parse(req.body);
      const { phoneNumber, amount } = input;

      const shortcode = process.env.MPESA_SHORTCODE;
      const passkey = process.env.MPESA_PASSKEY;
      const env = process.env.MPESA_ENVIRONMENT || 'sandbox';

      if (!shortcode || !passkey) {
        throw new Error("Missing M-Pesa Shortcode or Passkey");
      }

      // Record pending transaction
      let transaction = await storage.createTransaction({
        phoneNumber,
        amount
      });

      const token = await getMpesaToken();
      const baseUrl = env === 'production' 
        ? 'https://api.safaricom.co.ke' 
        : 'https://sandbox.safaricom.co.ke';

      const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);
      const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');
      
      // Determine public callback URL
      const host = req.get('host');
      const protocol = req.protocol === 'https' || req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
      const callbackUrl = `https://${host}/api/payments/callback`;

      const payload = {
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline", 
        Amount: amount,
        PartyA: phoneNumber,
        PartyB: shortcode,
        PhoneNumber: phoneNumber,
        CallBackURL: callbackUrl,
        AccountReference: "STK Push",
        TransactionDesc: "Payment via STK Push"
      };

      const stkResponse = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const stkData = await stkResponse.json();

      if (!stkResponse.ok || stkData.ResponseCode !== '0') {
        console.error("STK Push error:", stkData);
        transaction = (await storage.updateTransactionById(transaction.id, {
          status: 'failed',
          resultDesc: stkData.errorMessage || stkData.ResponseDescription || 'STK Push failed'
        })) || transaction;
        
        return res.status(400).json({ 
          message: stkData.errorMessage || stkData.ResponseDescription || "STK Push failed", 
          transaction 
        });
      }

      // Update transaction with request IDs
      transaction = (await storage.updateTransactionById(transaction.id, {
        merchantRequestId: stkData.MerchantRequestID,
        checkoutRequestId: stkData.CheckoutRequestID,
        resultDesc: 'Waiting for user to enter PIN...'
      })) || transaction;

      res.status(200).json({ 
        message: "STK Push initiated successfully. Please enter PIN on your phone.", 
        transaction 
      });

    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error(err);
      res.status(500).json({ message: (err as Error).message || "Internal Server Error" });
    }
  });

  // Callback endpoint for M-Pesa
  app.post("/api/payments/callback", async (req, res) => {
    try {
      const body = req.body;
      console.log("M-Pesa Callback received:", JSON.stringify(body, null, 2));

      if (body.Body && body.Body.stkCallback) {
        const callback = body.Body.stkCallback;
        const merchantRequestId = callback.MerchantRequestID;
        const resultCode = callback.ResultCode;
        const resultDesc = callback.ResultDesc;

        let status = 'failed';
        let receiptNumber = null;

        if (resultCode === 0 && callback.CallbackMetadata) {
          status = 'success';
          const items = callback.CallbackMetadata.Item;
          const receiptItem = items?.find((item: any) => item.Name === 'MpesaReceiptNumber');
          if (receiptItem) {
            receiptNumber = receiptItem.Value;
          }
        }

        if (merchantRequestId) {
          await storage.updateTransactionByMerchantRequestId(merchantRequestId, {
            status,
            resultDesc,
            ...(receiptNumber ? { receiptNumber } : {})
          });
        }
      }

      res.status(200).json({ ResultCode: 0, ResultDesc: "Accepted" });
    } catch (e) {
      console.error("Callback error", e);
      res.status(200).json({ ResultCode: 1, ResultDesc: "Error processing callback" });
    }
  });

  return httpServer;
}
