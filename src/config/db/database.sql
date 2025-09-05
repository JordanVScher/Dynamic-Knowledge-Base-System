-- Drop tables if they exist
DROP TABLE IF EXISTS resources;
DROP TABLE IF EXISTS topics;
DROP TABLE IF EXISTS users;

-- Create tables

-- Users table
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL,
    createdAt TEXT NOT NULL
);

-- Topics table
CREATE TABLE topics (
    id TEXT PRIMARY KEY,
    topicKey TEXT NOT NULL,
    name TEXT NOT NULL,
    content TEXT,
    version INTEGER NOT NULL DEFAULT 1,
    parentTopicId TEXT,
    createdAt TEXT NOT NULL,
    updatedAt TEXT,
    FOREIGN KEY(parentTopicId) REFERENCES topics(id)
);

-- Resources table
CREATE TABLE resources (
    id TEXT PRIMARY KEY,
    topicId TEXT NOT NULL,
    url TEXT NOT NULL,
    description TEXT,
    type TEXT,
    createdAt TEXT NOT NULL,
    updatedAt TEXT,
    FOREIGN KEY(topicId) REFERENCES topics(id)
);

-- Seed data
-- Users
INSERT INTO users (id, name, email, role, createdAt) VALUES 
('1', 'Alice Admin', 'alice.admin@example.com', 'Admin', datetime('now')),
('2', 'Bob Editor', 'bob.editor@example.com', 'Editor', datetime('now')),
('3', 'Carol Viewer', 'carol.viewer@example.com', 'Viewer', datetime('now')),
('4', 'David Editor', 'david.editor@example.com', 'Editor', datetime('now')),
('5', 'Eve Viewer', 'eve.viewer@example.com', 'Viewer', datetime('now'));

-- Topics
INSERT INTO topics (id, topicKey, name, content, version, parentTopicid, createdAt, updatedAt) VALUES
('1', 'tk1', 'Programming', 'All about programming languages', 1, NULL, datetime('now'), datetime('now')),
('2', 'tk2', 'JavaScript', 'JavaScript language and frameworks', 1, 'tk1', datetime('now'), datetime('now')),
('3', 'tk3', 'Python', 'Python language and frameworks', 1, 'tk1', datetime('now'), datetime('now')),
('4', 'tk4', 'Databases', 'Database concepts', 1, NULL, datetime('now'), datetime('now')),
('5', 'tk5', 'SQL', 'SQL language basics', 1, 'tk4', datetime('now'), datetime('now')),
('6', 'tk6', 'NoSQL', 'NoSQL databases overview', 1, 'tk4', datetime('now'), datetime('now')),
('7', 'tk1', 'Programming', 'Programming concepts and paradigms (updated)', 2, NULL, datetime('now'), datetime('now')),
('8', 'tk2', 'JavaScript', 'Modern JS, TypeScript, and frameworks', 2, 'tk1', datetime('now'), datetime('now')),
('9', 'tk3', 'Python', 'Python with data science and AI', 2, 'tk1', datetime('now'), datetime('now'));

-- Resources
INSERT INTO resources (id, topicId, url, description, type, createdAt, updatedAt) VALUES
('1', '2', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', 'MDN JavaScript Docs', 'article', datetime('now'), datetime('now')),
('2', '2', 'https://www.youtube.com/watch?v=W6NZfCO5SIk', 'JavaScript Tutorial Video', 'video', datetime('now'), datetime('now')),
('3', '3', 'https://www.python.org/doc/', 'Official Python Docs', 'article', datetime('now'), datetime('now')),
('4', '5', 'https://www.w3schools.com/sql/', 'SQL Tutorial', 'article', datetime('now'), datetime('now')),
('5', '6', 'https://www.mongodb.com/nosql-explained', 'NoSQL Overview', 'article', datetime('now'), datetime('now')),
('6', '1', 'https://www.freecodecamp.org/news/learn-to-code/', 'General Programming Guide', 'article', datetime('now'), datetime('now'));

-- Root: Programming
INSERT INTO topics (id, topicKey, name, content, version, parentTopicId, createdAt, updatedAt) VALUES
('11111111-1111-1111-1111-111111111111', 'aaaa1111-aaaa-1111-aaaa-111111111111', 'Programming', 'All about programming languages', 1, NULL, datetime('now'), datetime('now'));

-- Level 2 under Programming
INSERT INTO topics (id, topicKey, name, content, version, parentTopicId, createdAt, updatedAt) VALUES
('22222222-2222-2222-2222-222222222222', 'bbbb2222-bbbb-2222-bbbb-222222222222', 'JavaScript', 'JavaScript language and frameworks', 1, '11111111-1111-1111-1111-111111111111', datetime('now'), datetime('now')),
('33333333-3333-3333-3333-333333333333', 'cccc3333-cccc-3333-cccc-333333333333', 'Python', 'Python language and frameworks', 1, '11111111-1111-1111-1111-111111111111', datetime('now'), datetime('now'));

-- Level 3 under JavaScript
INSERT INTO topics (id, topicKey, name, content, version, parentTopicId, createdAt, updatedAt) VALUES
('44444444-4444-4444-4444-444444444444', 'dddd4444-dddd-4444-dddd-444444444444', 'Node.js', 'Node.js runtime and ecosystem', 1, '22222222-2222-2222-2222-222222222222', datetime('now'), datetime('now')),
('55555555-5555-5555-5555-555555555555', 'eeee5555-eeee-5555-eeee-555555555555', 'React', 'React library for UI development', 1, '22222222-2222-2222-2222-222222222222', datetime('now'), datetime('now'));

-- Level 3 under Python
INSERT INTO topics (id, topicKey, name, content, version, parentTopicId, createdAt, updatedAt) VALUES
('66666666-6666-6666-6666-666666666666', 'ffff6666-ffff-6666-ffff-666666666666', 'Django', 'Django web framework', 1, '33333333-3333-3333-3333-333333333333', datetime('now'), datetime('now')),
('77777777-7777-7777-7777-777777777777', 'gggg7777-gggg-7777-gggg-777777777777', 'Flask', 'Flask micro framework', 1, '33333333-3333-3333-3333-333333333333', datetime('now'), datetime('now'));
