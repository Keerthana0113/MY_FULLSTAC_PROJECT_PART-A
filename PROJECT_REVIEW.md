# Project Review — React and Node JS Lab (Part A)

Reviewed against the five practical components in the uploaded Atria Institute of Technology React and Node JS Lab syllabus (pages 1–2).

## Part A checklist

| Practical | Source-code finding | Assessment |
|---|---|---|
| 1. User authentication | Registration and login routes; email validation at registration; bcrypt password hashing; JWT creation and middleware; client logout clears the local session. | Implemented in source; runtime testing still required. |
| 2. User profile management | Authenticated profile read/update routes, input validation, password-change route and profile UI. | Implemented in source; runtime testing still required. |
| 3. Product management | Product create/list/detail/update/delete API; product grid; search, category filter, price sorting and detail page. | Part A requirements implemented. Update/delete API exists, but frontend edit/delete controls are not included. |
| 4. Shopping cart | MongoDB cart model with unique user; authenticated add, remove and quantity-update routes; populated product details and subtotal; responsive cart UI. | Implemented in source; runtime testing still required. |
| 5. Order processing | Checkout customer/address fields, order creation, stock checks/decrement, MongoDB order storage, confirmation, history and status display. | Implemented in source; runtime testing still required. |

## Part B items not fully implemented

- Profile-picture upload workflow is not present (the profile model stores a profile image value, but no upload flow is implemented).
- Product update/delete backend routes exist, but corresponding frontend management screens are missing.
- Admin panel is missing: admin login, manage users, manage products, view all orders and update order status.

## Important implementation notes

- Product records are scoped to the account that created them. The catalog therefore shows the signed-in user's own products, rather than a shared public catalog.
- Logout is client-side token/session clearing; there is no server-side token revocation endpoint.
- Order status can be viewed, but there is no admin workflow to change it.
- Product images are entered as image URLs; local file upload/storage is not implemented.
- Source review is not the same as an end-to-end test. Run both applications with a configured MongoDB database and verify each flow manually.

## Cart UI update

The cart page now displays products in a responsive card grid. Each card includes the product image (or placeholder), category, name, unit price, line total, description when available, quantity controls, stock note and remove action. The order summary remains alongside the grid on wide screens and moves below it on smaller screens.

## Environment setup and security

1. Copy `server/.env.example` to `server/.env`.
2. Set your own MongoDB connection string and a strong private JWT secret.
3. Never commit or share `server/.env`.

The supplied archive contained a `.env` file. It has been excluded from this revised archive. If its credentials were real, rotate the MongoDB credentials and JWT secret before using the project again.
