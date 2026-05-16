

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

app.get("/", (req, res) => {
  res.send("HONORA Cashback Online ✨");
});

app.post("/webhook/paid", async (req, res) => {
  try {
    const order = req.body;

    const customer = order.customer;

    const cashback =
      Number(order.total) * 0.05;

    const { data: existing } = await supabase
      .from("customers")
      .select("*")
      .eq("id", customer.id)
      .single();

    if (!existing) {
      await supabase.from("customers").insert({
        id: customer.id,
        name: customer.name,
        email: customer.email,
        cashback_balance: cashback
      });
    } else {
      await supabase
        .from("customers")
        .update({
          cashback_balance:
            Number(existing.cashback_balance) + cashback
        })
        .eq("id", customer.id);
    }

    await supabase
      .from("cashback_transactions")
      .insert({
        customer_id: customer.id,
        order_id: order.id,
        amount: cashback,
        type: "credito"
      });

    return res.json({
      success: true
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: error.message
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Servidor online");
});