-- Optimized Queries for Social Media Platform

-- 1. Get User Feed with Pagination (OPTIMIZED with feed_cache)
EXPLAIN SELECT 
    p.id,
    p.user_id,
    u.username,
    u.avatar_url,
    p.content,
    p.media_url,
    p.likes_count,
    p.comments_count,
    p.created_at
FROM feed_cache fc
JOIN posts p ON fc.post_id = p.id
JOIN users u ON p.user_id = u.id
WHERE fc.user_id = 1
    AND p.is_deleted = FALSE
ORDER BY fc.post_created_at DESC
LIMIT 20 OFFSET 0;

-- 2. Get User Feed WITHOUT Cache (Alternative approach)
EXPLAIN SELECT 
    p.id,
    p.user_id,
    u.username,
    p.content,
    p.likes_count,
    p.comments_count,
    p.created_at
FROM posts p
FORCE INDEX (idx_user_id_created)
JOIN users u ON p.user_id = u.id
WHERE p.user_id IN (
    SELECT following_id 
    FROM follows 
    WHERE follower_id = 1
)
AND p.is_deleted = FALSE
ORDER BY p.created_at DESC
LIMIT 20;

-- 3. Get Post with Like and Comment Counts (Using Denormalized Data)
EXPLAIN SELECT 
    p.id,
    p.user_id,
    u.username,
    u.avatar_url,
    p.content,
    p.media_url,
    p.likes_count,  -- Denormalized count
    p.comments_count, -- Denormalized count
    p.created_at,
    EXISTS(
        SELECT 1 FROM likes 
        WHERE likeable_type = 'post' 
        AND likeable_id = p.id 
        AND user_id = 1
    ) as user_liked
FROM posts p
JOIN users u ON p.user_id = u.id
WHERE p.id = 100;

-- 4. Get Comments for Post with Pagination
EXPLAIN SELECT 
    c.id,
    c.content,
    c.likes_count,
    c.created_at,
    u.username,
    u.avatar_url,
    EXISTS(
        SELECT 1 FROM likes 
        WHERE likeable_type = 'comment' 
        AND likeable_id = c.id 
        AND user_id = 1
    ) as user_liked
FROM comments c
JOIN users u ON c.user_id = u.id
WHERE c.post_id = 100
    AND c.is_deleted = FALSE
    AND c.parent_comment_id IS NULL
ORDER BY c.created_at DESC
LIMIT 20 OFFSET 0;

-- 5. Get User's Followers
EXPLAIN SELECT 
    u.id,
    u.username,
    u.full_name,
    u.avatar_url,
    u.followers_count,
    EXISTS(
        SELECT 1 FROM follows 
        WHERE follower_id = 1 
        AND following_id = u.id
    ) as is_following
FROM follows f
JOIN users u ON f.follower_id = u.id
WHERE f.following_id = 1
ORDER BY f.created_at DESC
LIMIT 20;

-- 6. Get User's Following
EXPLAIN SELECT 
    u.id,
    u.username,
    u.full_name,
    u.avatar_url,
    u.followers_count
FROM follows f
JOIN users u ON f.following_id = u.id
WHERE f.follower_id = 1
ORDER BY f.created_at DESC
LIMIT 20;

-- 7. Search Users (with Index)
EXPLAIN SELECT 
    id,
    username,
    full_name,
    avatar_url,
    followers_count,
    posts_count
FROM users
WHERE username LIKE 'john%' 
    OR full_name LIKE '%john%'
    AND is_active = TRUE
ORDER BY followers_count DESC
LIMIT 20;

-- 8. Get Trending Posts (Most Liked in Last 24 Hours)
EXPLAIN SELECT 
    p.id,
    p.content,
    p.likes_count,
    p.comments_count,
    p.created_at,
    u.username,
    u.avatar_url
FROM posts p
JOIN users u ON p.user_id = u.id
WHERE p.created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
    AND p.is_deleted = FALSE
ORDER BY p.likes_count DESC, p.comments_count DESC
LIMIT 20;

-- 9. Get User Statistics
SELECT 
    u.id,
    u.username,
    u.followers_count,
    u.following_count,
    u.posts_count,
    COALESCE(SUM(p.likes_count), 0) as total_likes_received,
    COALESCE(SUM(p.comments_count), 0) as total_comments_received
FROM users u
LEFT JOIN posts p ON u.id = p.user_id AND p.is_deleted = FALSE
WHERE u.id = 1
GROUP BY u.id;

-- 10. Check if User Liked Post (Optimized with Unique Index)
EXPLAIN SELECT EXISTS(
    SELECT 1 FROM likes 
    WHERE user_id = 1 
    AND likeable_type = 'post' 
    AND likeable_id = 100
) as user_liked;
