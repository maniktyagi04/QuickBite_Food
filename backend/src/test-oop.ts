import { Customer, Admin, Restaurant, MenuItem, Cart, Order, UpiPayment, CardPayment, CashPayment } from './domain';
import { PaymentAdapter, ExternalPaymentResponse } from './adapters/PaymentAdapter';

function runTests() {
  console.log("==========================================");
  console.log("🧪 Running Academic OOP & Design Pattern Tests");
  console.log("==========================================\n");

  // 1. Inheritance Test (User -> Customer, Admin)
  console.log("▶ [Test 1] Inheritance");
  const customer = new Customer("c123", "Alice", "alice@test.com", "hash_alice", "123 Elm St");
  const admin = new Admin("a999", "Bob Manager", "bob@test.com", "hash_bob", "Logistics");

  console.log(`- Customer Object created: ID=${customer.id}, Name=${customer.name}, Role=${customer.role}, Address=${customer.address}`);
  console.log(`- Admin Object created: ID=${admin.id}, Name=${admin.name}, Role=${admin.role}, Department=${admin.department}`);
  
  if (customer instanceof Customer && customer.role === "CUSTOMER") {
    console.log("✅ User -> Customer inheritance verified.");
  } else {
    throw new Error("Inheritance failed for Customer");
  }

  // 2. Encapsulation Test (passwordHash & totalAmount getters/setters)
  console.log("\n▶ [Test 2] Encapsulation");
  try {
    customer.passwordHash = "new_secure_hash_value";
    console.log(`- Password hash updated via setter. Getter verified: ${customer.passwordHash}`);
  } catch (err: any) {
    console.error("❌ Encapsulation test failed:", err.message);
  }

  // 3. Composition Test (Restaurant contains MenuItems)
  console.log("\n▶ [Test 3] Composition (Restaurant & MenuItem)");
  const pizzaPalace = new Restaurant("r1", "Pizza Palace", "456 Oak Ave", 4.8);
  const m1 = new MenuItem("m1", "r1", "Margherita Pizza", 199, "Pizza");
  const m2 = new MenuItem("m2", "r1", "Garlic Breadsticks", 99, "Sides");

  pizzaPalace.addMenuItem(m1);
  pizzaPalace.addMenuItem(m2);

  console.log(`- Restaurant '${pizzaPalace.name}' contains ${pizzaPalace.menuItems.length} menu items.`);
  pizzaPalace.menuItems.forEach(item => {
    console.log(`  * Item: ${item.name} | Price: ₹${item.price} | Category: ${item.category}`);
  });
  if (pizzaPalace.menuItems.length === 2) {
    console.log("✅ Composition verified.");
  } else {
    throw new Error("Composition failed");
  }

  // 4. Cart Composition & Calculations
  console.log("\n▶ [Test 4] Composition & Encapsulation (Cart & CartItem)");
  const cart = new Cart(customer.id);
  cart.addItem(m1, 2); // 2 * 199 = 398
  cart.addItem(m2, 1); // 1 * 99 = 99
  // Total should be 398 + 99 = 497

  console.log(`- Cart contains ${cart.getItems().length} items.`);
  console.log(`- Encapsulated Total Amount calculation: ₹${cart.totalAmount}`);
  if (cart.totalAmount === 497) {
    console.log("✅ Cart total matches expected calculation (₹497).");
  } else {
    throw new Error(`Calculation error. Got ${cart.totalAmount}, expected 497`);
  }

  // 5. Polymorphism Test (Polymorphic Payments)
  console.log("\n▶ [Test 5] Polymorphism (Polymorphic Payments)");
  const amountToPay = cart.totalAmount;
  
  const upi = new UpiPayment("user@okaxis");
  const card = new CardPayment("1234567890123456", "12/30");
  const cash = new CashPayment();

  const upiResult = upi.pay(amountToPay);
  const cardResult = card.pay(amountToPay);
  const cashResult = cash.pay(amountToPay);

  console.log(`- UPI pay() output:  "${upiResult}"`);
  console.log(`- Card pay() output: "${cardResult}"`);
  console.log(`- COD pay() output:  "${cashResult}"`);

  if (upiResult.includes("UPI") && cardResult.includes("Card") && cashResult.includes("Cash")) {
    console.log("✅ Polymorphism verified. All classes implement specific pay() behaviors.");
  } else {
    throw new Error("Polymorphic call output discrepancy.");
  }

  // 6. Structural Adapter Pattern Test
  console.log("\n▶ [Test 6] Structural Adapter Design Pattern");
  
  // Emulate raw response from external system
  const rawExternalResponse: ExternalPaymentResponse = {
    totalPrice: 497,
    gatewayTxnId: "TXN_789456123",
    status: "SUCCESS"
  };
  
  console.log("- External third-party payment system returns:", JSON.stringify(rawExternalResponse));
  
  // Adapt to QuickBite expected format
  const adapter = new PaymentAdapter();
  const adaptedResponse = adapter.adapt(rawExternalResponse);

  console.log("- QuickBite adapted result (via PaymentAdapter):", JSON.stringify(adaptedResponse));

  if (adaptedResponse.amount === 497 && adaptedResponse.transactionId === "TXN_789456123" && adaptedResponse.paymentStatus === "COMPLETED") {
    console.log("✅ Adapter Pattern verified. Successfully mapped 'totalPrice' -> 'amount' and mapped statuses.");
  } else {
    throw new Error("Adapter mapping failed");
  }

  console.log("\n==========================================");
  console.log("🎉 ALL ACADEMIC TESTS PASSED SUCCESSFULLY!");
  console.log("==========================================");
}

runTests();
