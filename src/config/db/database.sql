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
