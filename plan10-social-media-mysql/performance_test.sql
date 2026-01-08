-- Performance Testing Queries

-- Test 1: Feed Query Performance
SET @start_time = NOW(6);
CALL GetUserFeed(1, 20, 0);
SET @end_time = NOW(6);
SELECT TIMESTAMPDIFF(MICROSECOND, @start_time, @end_time) / 1000 as 'Feed Query Time (ms)';

-- Test 2: Post Details Performance
SET @start_time = NOW(6);
CALL GetPostDetails(100);
SET @end_time = NOW(6);
SELECT TIMESTAMPDIFF(MICROSECOND, @start_time, @end_time) / 1000 as 'Post Details Time (ms)';

-- Test 3: Index Usage Analysis
EXPLAIN SELECT * FROM posts 
WHERE user_id IN (SELECT following_id FROM follows WHERE follower_id = 1)
ORDER BY created_at DESC LIMIT 20;

-- Test 4: Like Count Performance
SET @start_time = NOW(6);
SELECT p.id, p.likes_count FROM posts p WHERE p.id = 100;
SET @end_time = NOW(6);
SELECT TIMESTAMPDIFF(MICROSECOND, @start_time, @end_time) / 1000 as 'Like Count Time (ms)';

-- Test 5: Partition Pruning Test
EXPLAIN PARTITIONS 
SELECT * FROM posts 
WHERE created_at >= '2024-02-01' AND created_at < '2024-03-01';

-- Test 6: Follow Check Performance
SET @start_time = NOW(6);
SELECT EXISTS(
    SELECT 1 FROM follows 
    WHERE follower_id = 1 AND following_id = 2
) as is_following;
SET @end_time = NOW(6);
SELECT TIMESTAMPDIFF(MICROSECOND, @start_time, @end_time) / 1000 as 'Follow Check Time (ms)';

-- Test 7: Table Statistics
SELECT 
    table_name,
    table_rows,
    avg_row_length,
    data_length / 1024 / 1024 as 'Data Size (MB)',
    index_length / 1024 / 1024 as 'Index Size (MB)'
FROM information_schema.tables
WHERE table_schema = 'digivo_quest'
    AND table_name IN ('users', 'posts', 'comments', 'likes', 'follows', 'feed_cache')
ORDER BY data_length DESC;

-- Test 8: Index Cardinality
SELECT 
    table_name,
    index_name,
    cardinality,
    column_name
FROM information_schema.statistics
WHERE table_schema = 'digivo_quest'
    AND table_name = 'posts'
ORDER BY cardinality DESC;
