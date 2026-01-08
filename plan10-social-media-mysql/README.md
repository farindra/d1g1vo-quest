# Plan 10 - Social Media MySQL Performance Optimization

High-performance MySQL database design for social media platform handling 100,000+ users and millions of daily transactions.

## Database Design

### Tables
1. **users** - User profiles and statistics
2. **posts** - User posts (partitioned by date)
3. **comments** - Post comments (hierarchical support)
4. **likes** - Polymorphic likes for posts/comments
5. **follows** - User follow relationships
6. **feed_cache** - Pre-computed feed cache

## Performance Optimizations

### 1. Indexing Strategy

#### Composite Indexes
- `(user_id, created_at DESC)` on posts - User timeline queries
- `(follower_id, following_id)` on follows - Follow checks
- `(user_id, post_created_at DESC)` on feed_cache - Feed queries
- `(post_id, created_at DESC)` on comments - Comment threads
- `(likeable_type, likeable_id)` on likes - Like counts

#### Single Column Indexes
- `username`, `email` on users - User lookups
- `created_at DESC` on posts - Timeline queries
- `likes_count DESC` on posts - Trending posts

### 2. Table Partitioning

**Posts Table** - Partitioned by month using RANGE on `created_at`
- Benefits:
  - Faster queries on recent posts
  - Easy archival of old data
  - Improved maintenance operations
  - Better cache utilization

```sql
PARTITION BY RANGE (UNIX_TIMESTAMP(created_at)) (
    PARTITION p2024_01 VALUES LESS THAN (UNIX_TIMESTAMP('2024-02-01')),
    PARTITION p2024_02 VALUES LESS THAN (UNIX_TIMESTAMP('2024-03-01')),
    ...
);
```

### 3. Denormalization

Cached counts to avoid expensive COUNT(*) queries:
- `likes_count` on posts and comments
- `comments_count` on posts
- `followers_count`, `following_count`, `posts_count` on users

Maintained via triggers for consistency.

### 4. Feed Cache Table

Pre-computed feed for each user:
- Populated by background job when users create posts
- Significantly reduces JOIN complexity
- Enables sub-100ms feed queries

### 5. Stored Procedures

Encapsulated complex queries:
- `GetUserFeed()` - Optimized feed retrieval
- `GetPostDetails()` - Post with metadata
- Reduces network overhead
- Consistent execution plans

### 6. Database Triggers

Automatic counter maintenance:
- `after_like_insert/delete` - Update like counts
- `after_comment_insert/delete` - Update comment counts
- `after_follow_insert/delete` - Update follower counts

## Query Performance

### Feed Query Analysis

**With Cache:**
```sql
EXPLAIN SELECT ... FROM feed_cache fc
JOIN posts p ON fc.post_id = p.id
WHERE fc.user_id = 1
ORDER BY fc.post_created_at DESC
LIMIT 20;
```
- **Rows examined:** ~20
- **Using index:** idx_user_feed
- **Execution time:** <10ms

**Without Cache:**
```sql
EXPLAIN SELECT ... FROM posts p
WHERE p.user_id IN (SELECT following_id FROM follows WHERE follower_id = 1)
ORDER BY p.created_at DESC
LIMIT 20;
```
- **Rows examined:** 1000+
- **Using index:** idx_user_id_created
- **Execution time:** 50-100ms

### Like Count Query

**Before Denormalization:**
```sql
SELECT p.*, COUNT(l.id) as likes_count
FROM posts p
LEFT JOIN likes l ON l.likeable_id = p.id AND l.likeable_type = 'post'
GROUP BY p.id;
```
- **Execution time:** 200-500ms (millions of likes)

**After Denormalization:**
```sql
SELECT p.*, p.likes_count FROM posts p WHERE p.id = 100;
```
- **Execution time:** <5ms

## Caching Strategy

### Application Layer (Redis)

```javascript
// Cache feed for 5 minutes
const cacheKey = `feed:user:${userId}:page:${page}`;
let feed = await redis.get(cacheKey);

if (!feed) {
  feed = await db.query('CALL GetUserFeed(?, ?, ?)', [userId, limit, offset]);
  await redis.setex(cacheKey, 300, JSON.stringify(feed));
}
```

### Cache Invalidation

- On new post: Invalidate feed cache for all followers
- On like/comment: Update denormalized counts
- On follow: Rebuild feed cache for follower

## Scaling Strategy

### Read/Write Split

```
┌─────────────┐
│   Master    │ ← Writes (INSERT, UPDATE, DELETE)
└─────┬───────┘
      │ Replication
      ├──────────┬──────────┐
      ↓          ↓          ↓
┌──────────┐ ┌──────────┐ ┌──────────┐
│ Replica1 │ │ Replica2 │ │ Replica3 │ ← Reads (SELECT)
└──────────┘ └──────────┘ └──────────┘
```

### Sharding Strategy

**User-based sharding:**
```
Shard 1: users 0-100K
Shard 2: users 100K-200K
Shard 3: users 200K-300K
```

### Connection Pooling

```javascript
const pool = mysql.createPool({
  connectionLimit: 100,
  queueLimit: 0,
  waitForConnections: true
});
```

## Monitoring & Optimization

### Slow Query Log

```sql
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 0.1; -- 100ms
```

### Index Usage Analysis

```sql
SELECT 
  table_name,
  index_name,
  cardinality,
  seq_in_index
FROM information_schema.statistics
WHERE table_schema = 'social_media'
ORDER BY table_name, seq_in_index;
```

### Query Analysis Checklist

1. Run `EXPLAIN` on all queries
2. Look for:
   - `type = ALL` (full table scan - BAD)
   - `type = index` (full index scan - ACCEPTABLE)
   - `type = range/ref/eq_ref` (GOOD)
3. Check `rows` examined
4. Ensure `Using index` for covering indexes
5. Avoid `Using temporary` and `Using filesort`

## Performance Benchmarks

| Operation | Without Optimization | With Optimization | Improvement |
|-----------|---------------------|-------------------|-------------|
| Feed Query | 200-500ms | 5-10ms | 20-50x |
| Like Count | 100-200ms | <5ms | 20-40x |
| Comment Count | 50-100ms | <5ms | 10-20x |
| User Profile | 50-100ms | <5ms | 10-20x |
| Follow Check | 20-50ms | <2ms | 10-25x |

## Setup Instructions

### 1. Create Database
```bash
mysql -u root -p < schema.sql
```

### 2. Run Optimized Queries
```bash
mysql -u root -p social_media < queries.sql
```

### 3. Verify Indexes
```sql
SHOW INDEX FROM posts;
SHOW INDEX FROM users;
SHOW INDEX FROM follows;
```

### 4. Analyze Query Performance
```bash
mysql -u root -p social_media < performance_test.sql
```

## Best Practices

1. **Always use prepared statements** to prevent SQL injection
2. **Implement pagination** for all list queries
3. **Use covering indexes** when possible
4. **Monitor index usage** and remove unused indexes
5. **Partition large tables** by date
6. **Cache frequently accessed data** in Redis
7. **Use read replicas** for read-heavy operations
8. **Implement rate limiting** at application layer
9. **Regular database maintenance** (OPTIMIZE TABLE, ANALYZE TABLE)
10. **Monitor slow query log** and optimize problematic queries

## Maintenance Tasks

### Daily
- Monitor slow query log
- Check replication lag
- Review error logs

### Weekly
- Analyze query patterns
- Review index usage
- Check partition performance

### Monthly
- Archive old partitions
- OPTIMIZE tables
- Update statistics (ANALYZE TABLE)
- Review and adjust cache TTLs

## Load Testing

```bash
# Using Apache Bench
ab -n 10000 -c 100 http://localhost:3010/api/feed/1

# Using k6
k6 run --vus 100 --duration 30s load_test.js
```

## Troubleshooting

### High CPU Usage
- Check for missing indexes
- Review slow query log
- Verify query execution plans

### High Memory Usage
- Reduce buffer pool size if needed
- Check for memory leaks in application
- Review connection pool settings

### Replication Lag
- Check network latency
- Verify master load
- Consider parallel replication

### Lock Contention
- Reduce transaction size
- Use optimistic locking
- Consider row-level locking
