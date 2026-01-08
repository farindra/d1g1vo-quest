# Plan 3 - Flight Booking Database Schema

Comprehensive database schema for flight booking system.

## Features
- User management with loyalty points
- Flight information management
- Booking system with status tracking
- Audit trail for booking changes
- Optimized indexes for query performance

## Tables

### users
- User information
- Loyalty points tracking
- Email and phone validation

### flights
- Flight details
- Seat availability tracking
- Flight status management

### bookings
- User-Flight relationship
- Booking status and payment tracking
- Seat quantity management

### booking_history
- Audit trail for all booking changes
- Status change tracking

## Indexes Strategy
- Primary keys on all tables
- Unique indexes on email and flight_number
- Composite indexes for common query patterns
- Foreign key indexes for join optimization

## Query Optimization
1. Use composite index (user_id, flight_id, booking_status) for user booking queries
2. Index on departure_time for flight search
3. Index on booking_status for status filtering
4. Index on loyalty_points for rewards queries

## Sample Queries

```sql
-- Get user bookings with flight info
SELECT b.*, f.flight_number, f.origin, f.destination 
FROM bookings b 
JOIN flights f ON b.flight_id = f.id 
WHERE b.user_id = 1 AND b.booking_status = 'confirmed';

-- Check available flights
SELECT * FROM flights 
WHERE origin = 'Jakarta' 
AND destination = 'Bali' 
AND departure_time >= NOW() 
AND available_seats > 0;
```
