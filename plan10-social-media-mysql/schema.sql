-- Social Media Database Schema for High Traffic (100,000+ users, millions of daily transactions)

-- Users Table
CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    bio TEXT,
    avatar_url VARCHAR(500),
    followers_count INT UNSIGNED DEFAULT 0,
    following_count INT UNSIGNED DEFAULT 0,
    posts_count INT UNSIGNED DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_followers_count (followers_count DESC),
    INDEX idx_created_at (created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Posts Table (Partitioned by date for better performance)
CREATE TABLE posts (
    id BIGINT UNSIGNED AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    content TEXT NOT NULL,
    media_url VARCHAR(500),
    likes_count INT UNSIGNED DEFAULT 0,
    comments_count INT UNSIGNED DEFAULT 0,
    shares_count INT UNSIGNED DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (id, created_at),
    INDEX idx_user_id_created (user_id, created_at DESC),
    INDEX idx_created_at (created_at DESC),
    INDEX idx_likes_count (likes_count DESC),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
PARTITION BY RANGE (UNIX_TIMESTAMP(created_at)) (
    PARTITION p2024_01 VALUES LESS THAN (UNIX_TIMESTAMP('2024-02-01')),
    PARTITION p2024_02 VALUES LESS THAN (UNIX_TIMESTAMP('2024-03-01')),
    PARTITION p2024_03 VALUES LESS THAN (UNIX_TIMESTAMP('2024-04-01')),
    PARTITION p_future VALUES LESS THAN MAXVALUE
);

-- Comments Table
CREATE TABLE comments (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    post_id BIGINT UNSIGNED NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    content TEXT NOT NULL,
    parent_comment_id BIGINT UNSIGNED NULL,
    likes_count INT UNSIGNED DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    INDEX idx_post_id_created (post_id, created_at DESC),
    INDEX idx_user_id (user_id),
    INDEX idx_parent_comment (parent_comment_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Likes Table (Denormalized for performance)
CREATE TABLE likes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    likeable_type ENUM('post', 'comment') NOT NULL,
    likeable_id BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_like (user_id, likeable_type, likeable_id),
    INDEX idx_likeable (likeable_type, likeable_id),
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at DESC),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Follows Table (Optimized for feed queries)
CREATE TABLE follows (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    follower_id BIGINT UNSIGNED NOT NULL,
    following_id BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_follow (follower_id, following_id),
    INDEX idx_follower_id (follower_id),
    INDEX idx_following_id (following_id),
    INDEX idx_created_at (created_at DESC),
    FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Feed Cache Table (for better performance)
CREATE TABLE feed_cache (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    post_id BIGINT UNSIGNED NOT NULL,
    post_created_at TIMESTAMP NOT NULL,
    cached_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_user_post (user_id, post_id),
    INDEX idx_user_feed (user_id, post_created_at DESC),
    INDEX idx_cached_at (cached_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Optimized Feed Query with Pagination
DELIMITER //
CREATE PROCEDURE GetUserFeed(
    IN p_user_id BIGINT UNSIGNED,
    IN p_limit INT,
    IN p_offset INT
)
BEGIN
    -- Option 1: Using feed_cache (recommended for high traffic)
    SELECT 
        p.id,
        p.user_id,
        u.username,
        u.avatar_url,
        p.content,
        p.media_url,
        p.likes_count,
        p.comments_count,
        p.created_at,
        (SELECT COUNT(*) FROM likes WHERE likeable_type = 'post' AND likeable_id = p.id AND user_id = p_user_id) as user_liked
    FROM feed_cache fc
    JOIN posts p ON fc.post_id = p.id
    JOIN users u ON p.user_id = u.id
    WHERE fc.user_id = p_user_id 
        AND p.is_deleted = FALSE
    ORDER BY fc.post_created_at DESC
    LIMIT p_limit OFFSET p_offset;
END //
DELIMITER ;

-- Alternative Feed Query (without cache)
DELIMITER //
CREATE PROCEDURE GetUserFeedNoCa che(
    IN p_user_id BIGINT UNSIGNED,
    IN p_limit INT,
    IN p_offset INT
)
BEGIN
    SELECT 
        p.id,
        p.user_id,
        u.username,
        u.avatar_url,
        p.content,
        p.media_url,
        p.likes_count,
        p.comments_count,
        p.created_at,
        EXISTS(SELECT 1 FROM likes WHERE likeable_type = 'post' AND likeable_id = p.id AND user_id = p_user_id) as user_liked
    FROM posts p
    JOIN users u ON p.user_id = u.id
    WHERE p.user_id IN (
        SELECT following_id FROM follows WHERE follower_id = p_user_id
    )
    AND p.is_deleted = FALSE
    ORDER BY p.created_at DESC
    LIMIT p_limit OFFSET p_offset;
END //
DELIMITER ;

-- Get Post with Likes and Comments Count
DELIMITER //
CREATE PROCEDURE GetPostDetails(IN p_post_id BIGINT UNSIGNED)
BEGIN
    SELECT 
        p.*,
        u.username,
        u.avatar_url,
        p.likes_count,
        p.comments_count
    FROM posts p
    JOIN users u ON p.user_id = u.id
    WHERE p.id = p_post_id AND p.is_deleted = FALSE;
END //
DELIMITER ;

-- Trigger to update denormalized counts on like
DELIMITER //
CREATE TRIGGER after_like_insert
AFTER INSERT ON likes
FOR EACH ROW
BEGIN
    IF NEW.likeable_type = 'post' THEN
        UPDATE posts SET likes_count = likes_count + 1 WHERE id = NEW.likeable_id;
    ELSEIF NEW.likeable_type = 'comment' THEN
        UPDATE comments SET likes_count = likes_count + 1 WHERE id = NEW.likeable_id;
    END IF;
END //

CREATE TRIGGER after_like_delete
AFTER DELETE ON likes
FOR EACH ROW
BEGIN
    IF OLD.likeable_type = 'post' THEN
        UPDATE posts SET likes_count = likes_count - 1 WHERE id = OLD.likeable_id;
    ELSEIF OLD.likeable_type = 'comment' THEN
        UPDATE comments SET likes_count = likes_count - 1 WHERE id = OLD.likeable_id;
    END IF;
END //
DELIMITER ;

-- Trigger to update comments count
DELIMITER //
CREATE TRIGGER after_comment_insert
AFTER INSERT ON comments
FOR EACH ROW
BEGIN
    UPDATE posts SET comments_count = comments_count + 1 WHERE id = NEW.post_id;
END //

CREATE TRIGGER after_comment_delete
AFTER DELETE ON comments
FOR EACH ROW
BEGIN
    UPDATE posts SET comments_count = comments_count - 1 WHERE id = OLD.post_id;
END //
DELIMITER ;

-- Trigger to update followers/following count
DELIMITER //
CREATE TRIGGER after_follow_insert
AFTER INSERT ON follows
FOR EACH ROW
BEGIN
    UPDATE users SET following_count = following_count + 1 WHERE id = NEW.follower_id;
    UPDATE users SET followers_count = followers_count + 1 WHERE id = NEW.following_id;
END //

CREATE TRIGGER after_follow_delete
AFTER DELETE ON follows
FOR EACH ROW
BEGIN
    UPDATE users SET following_count = following_count - 1 WHERE id = OLD.follower_id;
    UPDATE users SET followers_count = followers_count - 1 WHERE id = OLD.following_id;
END //
DELIMITER ;

-- Sample Data
INSERT INTO users (username, email, full_name, bio) VALUES
('john_doe', 'john@example.com', 'John Doe', 'Tech enthusiast'),
('jane_smith', 'jane@example.com', 'Jane Smith', 'Designer & Developer'),
('bob_wilson', 'bob@example.com', 'Bob Wilson', 'Photography lover');

-- Indexes Analysis Comments
/*
Performance Optimization Strategy:

1. COMPOSITE INDEXES:
   - (user_id, created_at DESC) on posts: Optimizes user timeline queries
   - (follower_id, following_id) on follows: Fast follow relationship checks
   - (user_id, post_created_at DESC) on feed_cache: Optimized feed queries

2. PARTITIONING:
   - Posts table partitioned by month: Improves query performance on recent posts
   - Old partitions can be archived or compressed

3. DENORMALIZATION:
   - likes_count, comments_count on posts: Avoid COUNT(*) queries
   - followers_count, following_count on users: Quick stats display
   - Triggers maintain consistency

4. CACHING STRATEGY:
   - feed_cache table: Pre-computed feed for each user
   - Background job updates cache when new posts created
   - Reduces JOIN complexity on feed queries

5. REDIS CACHING (Application Layer):
   - Cache feed results for 5-10 minutes
   - Cache user profiles
   - Cache post details
   - Invalidate on updates

6. QUERY OPTIMIZATION:
   - Use EXPLAIN to analyze queries
   - Avoid SELECT *
   - Use covering indexes where possible
   - Implement pagination properly
   - Use stored procedures for complex queries

7. READ REPLICAS:
   - Master for writes
   - Read replicas for feed and timeline queries
   - Distribute read load

8. MONITORING:
   - Track slow query log
   - Monitor index usage
   - Watch for table locks
   - Monitor replication lag
*/
