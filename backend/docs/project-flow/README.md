# MERN CRUD Backend Flow

This document explains how the current backend works, especially the flow where the user is picked from the JWT token, the user's cart is converted into an order, and reviews are created from delivered orders.

## Main Idea

The client does not send `user_id` in protected requests.

Instead, the client sends a JWT token:

```http
Authorization: Bearer YOUR_TOKEN_HERE
```

The `protect` middleware verifies that token, finds the user in MongoDB, and attaches the user to the request:

```js
req.user = user;
```

After that, controllers can use:

```js
req.user._id
```

That is how the backend knows which user is adding to cart, creating an order, fetching their own orders, or creating a review.

## Mounted Routes

Current route mounting happens in `backend/src/app.js`.

```js
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/auth", userRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
```

## Authentication Flow

1. User registers or logs in.
2. Backend creates a JWT using the user's `_id`.
3. Client stores the token.
4. Client sends the token in `Authorization` header for protected APIs.
5. `protect` middleware verifies the token.
6. `protect` loads the user from MongoDB.
7. `protect` sets `req.user`.
8. Controller uses `req.user._id`.

```mermaid
sequenceDiagram
    participant Client
    participant AuthAPI as Auth API
    participant JWT as JWT Token
    participant ProtectedAPI as Protected API
    participant DB as MongoDB

    Client->>AuthAPI: Login/Register with credentials
    AuthAPI->>DB: Find/Create user
    AuthAPI->>JWT: Sign token with user id
    AuthAPI-->>Client: Return user + token
    Client->>ProtectedAPI: Request with Authorization Bearer token
    ProtectedAPI->>JWT: Verify token
    ProtectedAPI->>DB: Find user by decoded id
    DB-->>ProtectedAPI: User document
    ProtectedAPI->>ProtectedAPI: Set req.user = user
```

## Cart Flow

When a user adds a product to cart:

1. Client calls `POST /api/cart`.
2. `protect` gets the logged-in user from token.
3. Cart service receives `req.user._id`.
4. Cart service checks if the product exists.
5. Cart service checks if stock is enough.
6. Cart service finds the user's cart by `user_id`.
7. If cart does not exist, it creates one.
8. If product already exists in cart, it increases quantity.
9. If product does not exist in cart, it pushes a new item.
10. Cart totals are recalculated.

Cart stores product reference and quantity:

```js
{
  user_id: req.user._id,
  items: [
    {
      product_id,
      quantity,
      price
    }
  ]
}
```

## Order Creation Flow

Endpoint:

```http
POST /api/orders
```

Example body:

```json
{
  "shippingAddress": {
    "fullName": "Haseeb Ullah",
    "phone": "03001234567",
    "address": "House 123, Street 4",
    "city": "Islamabad",
    "postalCode": "44000",
    "country": "Pakistan"
  },
  "paymentMethod": "COD"
}
```

Notice: the body does not contain `user_id` or product items.

The order products come from the user's cart.

Flow:

1. Client sends `POST /api/orders` with shipping and payment data.
2. Client also sends JWT token in `Authorization` header.
3. `protect` middleware verifies token.
4. `protect` sets `req.user`.
5. `order.controller.js` calls:

```js
orderServices.createOrder(req.user._id, req.body);
```

6. `order.service.js` finds the cart:

```js
Cart.findOne({ user_id: userId })
```

7. Cart items are populated from Product:

```js
populate({
  path: "items.product_id",
  select: "name image brand price stock",
})
```

8. For every cart item, service checks product stock.
9. Service copies product details into `order.items`.
10. Service calculates `subtotal`, `shippingFee`, `tax`, `discount`, and `totalAmount`.
11. Service creates the order.
12. Service decreases product stock.
13. Service clears the cart.
14. Transaction commits.

Important: the order stores a snapshot of product details.

That means this data is copied into the order:

```js
{
  product_id: product._id,
  name: product.name,
  image: product.image,
  brand: product.brand,
  quantity: item.quantity,
  price: product.price,
  totalPrice: product.price * item.quantity
}
```

So if the product name or price changes later, the old order still keeps the original order details.

```mermaid
sequenceDiagram
    participant Client
    participant Protect as protect middleware
    participant OrderController
    participant OrderService
    participant Cart
    participant Product
    participant Order

    Client->>Protect: POST /api/orders with token + shippingAddress
    Protect->>Protect: Verify token
    Protect->>OrderController: req.user is available
    OrderController->>OrderService: createOrder(req.user._id, req.body)
    OrderService->>Cart: Find cart by user_id
    Cart-->>OrderService: Cart with product_id + quantity
    OrderService->>Product: Populate product details
    Product-->>OrderService: name, image, brand, price, stock
    OrderService->>Product: Decrease stock
    OrderService->>Order: Create order with copied item details
    OrderService->>Cart: Clear cart items
    OrderService-->>OrderController: Created order
    OrderController-->>Client: success true + order data
```

## Get My Orders Flow

Endpoint:

```http
GET /api/orders/my-orders
```

Flow:

1. Client sends token.
2. `protect` middleware sets `req.user`.
3. Controller calls:

```js
orderServices.getMyOrders(req.user._id);
```

4. Service finds orders:

```js
Order.find({ user_id: userId }).sort({ createdAt: -1 });
```

5. Only orders for the logged-in user are returned.

## Get One Order Flow

Endpoint:

```http
GET /api/orders/:id
```

Flow:

1. Client sends token.
2. Controller passes `req.user._id`, `req.params.id`, and `req.user.role`.
3. If user is not admin, service adds `user_id` to query.
4. Normal users can only fetch their own orders.
5. Admin can fetch any order.

```js
const query = { _id: orderId };

if (userRole !== "admin") {
  query.user_id = userId;
}
```

## Update Order Status Flow

Endpoint:

```http
PUT /api/orders/:id/status
```

Only admin can access this route.

Flow:

1. `protect` checks token.
2. `authorizeRoles("admin")` checks user role.
3. Body is validated.
4. Service finds order.
5. Cancelled orders cannot be updated.
6. If status becomes `delivered`, `deliveredAt` is set.
7. If payment method is `COD` and status becomes `delivered`, payment status becomes `paid`.
8. If status becomes `cancelled`, `cancelledAt` is set.

## Cancel My Order Flow

Endpoint:

```http
PUT /api/orders/:id/cancel
```

Flow:

1. User sends token.
2. Service finds order using both `_id` and `user_id`.
3. User can only cancel their own order.
4. Only `pending` and `confirmed` orders can be cancelled.
5. Product stock is restored.
6. Order status becomes `cancelled`.
7. `cancelledAt` is set.

## Review Creation Flow

Endpoint:

```http
POST /api/reviews
```

Example body:

```json
{
  "product_id": "6a4ce7e1f810119345ff489c",
  "order_id": "6a4e244647771b2885e6f3b0",
  "rating": 5,
  "comment": "Very good product quality"
}
```

Flow:

1. Client sends token.
2. `protect` sets `req.user`.
3. Controller calls:

```js
reviewService.createReview(req.user._id, req.body);
```

4. Service checks product exists.
5. Service checks order exists for this user:

```js
Order.findOne({
  _id: order_id,
  user_id: userId,
});
```

6. Service checks order status is `delivered`.
7. Service checks the product exists in that order.
8. Service checks user did not already review the same product for the same order.
9. Service creates review.

This means a user cannot review a product unless:

- the user is logged in
- the order belongs to that user
- the order is delivered
- the product exists inside that order
- the user has not already reviewed that product for that order

```mermaid
sequenceDiagram
    participant Client
    participant Protect as protect middleware
    participant ReviewController
    participant ReviewService
    participant Product
    participant Order
    participant Review

    Client->>Protect: POST /api/reviews with token + review body
    Protect->>ReviewController: req.user is available
    ReviewController->>ReviewService: createReview(req.user._id, req.body)
    ReviewService->>Product: Check product exists
    ReviewService->>Order: Find order by order_id + user_id
    ReviewService->>Order: Check orderStatus is delivered
    ReviewService->>Order: Check product exists in order.items
    ReviewService->>Review: Check duplicate review
    ReviewService->>Review: Create review
    ReviewService-->>ReviewController: Created review
    ReviewController-->>Client: success true + review data
```

## ERD

This ERD describes the current backend data model.

```mermaid
erDiagram
    USER ||--o| CART : owns
    USER ||--o{ ORDER : places
    USER ||--o{ REVIEW : writes
    CATEGORY ||--o{ PRODUCT : contains
    PRODUCT ||--o{ CART_ITEM : added_as
    PRODUCT ||--o{ ORDER_ITEM : ordered_as
    PRODUCT ||--o{ REVIEW : reviewed
    CART ||--o{ CART_ITEM : has
    ORDER ||--o{ ORDER_ITEM : has
    ORDER ||--o{ REVIEW : receives

    USER {
        ObjectId _id
        String name
        String email
        String password
        String role
        String phone
        Boolean isActive
        Date createdAt
        Date updatedAt
    }

    CATEGORY {
        ObjectId _id
        String name
        String slug
        String description
        Boolean isActive
        Date createdAt
        Date updatedAt
    }

    PRODUCT {
        ObjectId _id
        String name
        String slug
        ObjectId category
        String brand
        String description
        Number price
        Number stock
        String image
        Date createdAt
        Date updatedAt
    }

    CART {
        ObjectId _id
        ObjectId user_id
        Number totalItems
        Number totalAmount
    }

    CART_ITEM {
        ObjectId product_id
        Number price
        Number quantity
        Date createdAt
        Date updatedAt
    }

    ORDER {
        ObjectId _id
        ObjectId user_id
        String orderNumber
        Object shippingAddress
        String paymentMethod
        String paymentStatus
        String orderStatus
        Number subtotal
        Number shippingFee
        Number tax
        Number discount
        Number totalAmount
        Date deliveredAt
        Date cancelledAt
        Date createdAt
        Date updatedAt
    }

    ORDER_ITEM {
        ObjectId product_id
        String name
        String image
        String brand
        Number quantity
        Number price
        Number totalPrice
    }

    REVIEW {
        ObjectId _id
        ObjectId user_id
        ObjectId product_id
        ObjectId order_id
        Number rating
        String comment
        Boolean isApproved
        Date createdAt
        Date updatedAt
    }
```

## Current Relationship Notes

- `Cart.user_id` references `User`.
- `Cart.items.product_id` references `Product`.
- `Product.category` references `Category`.
- `Order.user_id` references `User`.
- `Order.items.product_id` references `Product`.
- `Review.user_id` references `User`.
- `Review.product_id` references `Product`.
- `Review.order_id` references `Order`.

## Important Code Locations

- App routes: `backend/src/app.js`
- Auth middleware: `backend/src/middleware/auth.middleware.js`
- Validation middleware: `backend/src/middleware/validator.middleware.js`
- User model: `backend/src/features/user/user.model.js`
- Product model: `backend/src/features/products/product.model.js`
- Category model: `backend/src/features/category/category.model.js`
- Cart model: `backend/src/features/cart/cart.model.js`
- Cart service: `backend/src/features/cart/cart.service.js`
- Order model: `backend/src/features/order/order.model.js`
- Order routes: `backend/src/features/order/order.routes.js`
- Order controller: `backend/src/features/order/order.controller.js`
- Order service: `backend/src/features/order/order.service.js`
- Review model: `backend/src/features/review/review.modal.js`
- Review routes: `backend/src/features/review/review.route.js`
- Review controller: `backend/src/features/review/review.controller.js`
- Review service: `backend/src/features/review/review.service.js`

## Short Mental Model

Think of the backend like this:

1. Token tells backend who the user is.
2. Cart belongs to that user.
3. Order is created from that user's cart.
4. Product details are copied into the order.
5. Cart is cleared after order creation.
6. User can fetch only their own orders unless admin.
7. User can review only products from their delivered orders.

