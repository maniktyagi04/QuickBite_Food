# Entity-Relationship (ER) Diagram - QuickBite

This document details the database schema and entity relationships for the QuickBite database.

```mermaid
erDiagram
    USER {
        string id PK
        string name
        string email
        string password
        string role
    }

    RESTAURANT {
        string id PK
        string name
        string address
        float rating
    }

    MENU_ITEM {
        string id PK
        string restaurantId FK
        string name
        float price
        string category
    }

    ORDER {
        string id PK
        string userId FK
        float totalAmount
        string status
        datetime createdAt
    }

    ORDER_ITEM {
        string id PK
        string orderId FK
        string menuItemId FK
        int quantity
    }

    PAYMENT {
        string id PK
        string orderId FK
        string paymentMethod
        string paymentStatus
    }

    USER ||--o{ ORDER : "places"
    RESTAURANT ||--o{ MENU_ITEM : "contains"
    ORDER ||--|{ ORDER_ITEM : "contains"
    MENU_ITEM ||--o{ ORDER_ITEM : "ordered_in"
    ORDER ||--|| PAYMENT : "paid_by"
```
