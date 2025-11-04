# Advanced E-Commerce API (Assignment)

## Features
- JWT authentication + role-based access (USER / ADMIN)
- Cart management
- Atomic checkout with stock reservation (Mongoose transactions)
- Mock payment endpoint to finalize orders
- Order expiry after 15 minutes (releases reserved stock, cancels order)
- Admin endpoints to update order status
- Pagination / filtering / sorting
- Validation using Joi
- Centralized error handling
- In-memory job queue to simulate async tasks (confirmation email)

## Setup
1. Install dependencies:
   ```bash
   npm install





## 🧪 API Testing with Postman

You can test the full workflow using this Postman Collection:

📁 [Advance-ecommerce-api.postman_collection.json]

Import it in Postman → Set `Authorization` as Bearer Token → and follow the sequence:
1. Register User
2. Login
3. Add Products (Admin)
4. Add to Cart
5. Checkout Order
6. Pay Order
7. View Orders




# OR YOU CAN GO MANUALLY THROUGH THE BELOW INSTRUCTIONS:-




# to register auth: use this end api:- http://localhost:4000/auth/register with post method and pass the data in body in given json formate
{
  "name": "Shahina Parveen",
  "email": "shahina@example.com",
  "password": "123456",
  "role": "USER"
}

# to login auth: use this end api:- http://localhost:4000/auth/login with post method and pass the data in body in given json formate
{
  "email": "shahina@example.com",
  "password": "123456",
}
# to update product by id use this end api:http://localhost:4000/products/690a39ebfe7843b753e7a9b2 with put method 

# to add product use this api: http://localhost:4000/products with post method and pass the data in body in given json formate
{
  "name": "Laptop",
  "price": 65000,
  "description": "High performance laptop",
  "availableStock": 20
}

# to show list of product use this api: GET http://localhost:4000/products 

# to delete the product with id : DELETE http://localhost:4000/products/:id

# to show the cart items: GET http://localhost:4000/cart

# to add products in cart: POST http://localhost:4000/cart/items
{
  "productId": "PRODUCT_ID_HERE",
  "quantity": 2
}

# to delete items from cart : DELETE http://localhost:4000/cart/items/:id

# to show all orders: GET http://localhost:4000/orders

# to checkout orde: POST http://localhost:4000/orders/checkout
body:
{
  "items": [
    {
      "productId": "690a3d8dfe7843b753e7a9be",
      "quantity": 2
    },
    {
      "productId": "690a3a54fe7843b753e7a9b5",
      "quantity": 1
    }
  ]
}

# to make payment POST http://localhost:4000/orders/:id/pay
body:
{
   
  "transactionId": "TXN123456789",
  "amount": 20000,
  "status": "SUCCESS"
}

# to show order by order id GET http://localhost:4000/orders/:id

# Admin can see all the orders: GET http://localhost:4000/admin/orders

# Admin can update the order PATCH http://localhost:4000/admin/orders/:id/status
body:
{"status": "CANCEL"}