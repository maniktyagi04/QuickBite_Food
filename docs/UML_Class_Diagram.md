# UML Class Diagram - QuickBite

This document details the Object-Oriented design of the QuickBite Food Ordering System.

```mermaid
classDiagram
    direction TB

    %% Interfaces
    class CustomerActions {
        <<interface>>
        +viewRestaurants() List~Restaurant~
        +addToCart(item: MenuItem, qty: number) void
        +placeOrder() Order
    }

    class AdminActions {
        <<interface>>
        +addMenuItem(restaurantId: string, item: MenuItem) void
        +manageOrders() List~Order~
    }

    class PaymentMethod {
        <<interface>>
        +pay(amount: number) string
    }

    %% Classes
    class User {
        +string id
        +string name
        +string email
        +string role
        -string password
        +getPassword() string
        +setPassword(password: string) void
    }

    class Customer {
        +string address
        +viewRestaurants() List~Restaurant~
        +addToCart(item: MenuItem, qty: number) void
        +placeOrder() Order
    }

    class Admin {
        +string department
        +addMenuItem(restaurantId: string, item: MenuItem) void
        +manageOrders() List~Order~
    }

    class Restaurant {
        +string id
        +string name
        +string address
        +number rating
        -List~MenuItem~ menuItems
        +getMenuItems() List~MenuItem~
        +addMenuItem(item: MenuItem) void
    }

    class MenuItem {
        +string id
        +string restaurantId
        +string name
        +number price
        +string category
    }

    class Cart {
        +string userId
        -List~CartItem~ items
        -number totalAmount
        +getItems() List~CartItem~
        +addItem(item: MenuItem, qty: number) void
        +removeItem(itemId: string) void
        +updateQuantity(itemId: string, qty: number) void
        +getTotalAmount() number
    }

    class CartItem {
        +MenuItem menuItem
        +number quantity
    }

    class Order {
        +string id
        +string userId
        -List~OrderItem~ items
        -number totalAmount
        -string status
        -Date createdAt
        +getItems() List~OrderItem~
        +getStatus() string
        +setStatus(status: string) void
        +getTotalAmount() number
    }

    class OrderItem {
        +string id
        +string menuItemId
        +number quantity
        +number price
    }

    class UpiPayment {
        +string upiId
        +pay(amount: number) string
    }

    class CardPayment {
        +string cardNumber
        +string expiry
        +pay(amount: number) string
    }

    class CashPayment {
        +pay(amount: number) string
    }

    %% Adapter Pattern
    class ExternalPaymentPayload {
        +number totalPrice
        +string gatewayTxnId
        +string status
    }

    class PaymentAdapter {
        +adapt(externalPayload: ExternalPaymentPayload) AdaptedPaymentResponse
    }

    class AdaptedPaymentResponse {
        +number amount
        +string transactionId
        +string paymentStatus
    }

    %% Relationships
    User <|-- Customer : Inheritance
    User <|-- Admin : Inheritance

    CustomerActions <|.. Customer : Implements
    AdminActions <|.. Admin : Implements
    PaymentMethod <|.. UpiPayment : Implements
    PaymentMethod <|.. CardPayment : Implements
    PaymentMethod <|.. CashPayment : Implements

    Restaurant *-- MenuItem : Composition (Contains)
    Cart *-- CartItem : Composition (Contains)
    Order *-- OrderItem : Composition (Contains)

    Customer --> Cart : Uses
    Customer --> Order : Places
    Order --> PaymentMethod : Strategy / Dependency Injection
    PaymentAdapter --> ExternalPaymentPayload : Adapts
