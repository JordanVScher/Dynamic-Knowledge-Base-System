-- Drop tables if they exist
DROP TABLE IF EXISTS resources;
DROP TABLE IF EXISTS topics;
DROP TABLE IF EXISTS users;

-- Create tables

CREATE TABLE users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL,
    createdAt TEXT NOT NULL
);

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

-- Users
INSERT INTO users (id, name, email, role, createdAt) VALUES
('a14b4c1e-6d2f-44aa-8b3f-91f1e5f3a1b2', 'Alice Admin', 'alice.admin@example.com', 'Admin', datetime('now')),
('b27d3e2f-5c4b-4f12-9a7e-83c4d1b6e2f3', 'Bob Editor', 'bob.editor@example.com', 'Editor', datetime('now')),
('c31f4b5d-8e2c-4a11-a2b5-4d7f6a2b1e3c', 'Carol Viewer', 'carol.viewer@example.com', 'Viewer', datetime('now')),
('d45a5e6c-9b3d-4c12-b5a7-2e4f5b6c7d8e', 'David Editor', 'david.editor@example.com', 'Editor', datetime('now')),
('e56b6f7d-0c4e-4d13-c7b8-3f5g6c7d8e9f', 'Eve Viewer', 'eve.viewer@example.com', 'Viewer', datetime('now'));

-- Topics
INSERT INTO topics (id, topicKey, name, content, version, parentTopicId, createdAt, updatedAt) VALUES
('111e22c3-44a5-4f6b-88a1-123456abcdef', 'tk1', 'Programming', 'All about programming languages', 1, NULL, datetime('now'), datetime('now')),
('222f33d4-55b6-4g7c-99b2-234567abcdef', 'tk2', 'JavaScript', 'JavaScript language and frameworks', 1, '111e22c3-44a5-4f6b-88a1-123456abcdef', datetime('now'), datetime('now')),
('333g44e5-66c7-4h8d-aa3c-345678abcdef', 'tk3', 'Python', 'Python language and frameworks', 1, '111e22c3-44a5-4f6b-88a1-123456abcdef', datetime('now'), datetime('now')),
('444h55f6-77d8-4i9e-bb4d-456789abcdef', 'tk4', 'Databases', 'Database concepts', 1, NULL, datetime('now'), datetime('now')),
('555i66g7-88e9-4j0f-cc5e-56789abcdef0', 'tk5', 'SQL', 'SQL language basics', 1, '444h55f6-77d8-4i9e-bb4d-456789abcdef', datetime('now'), datetime('now')),
('666j77h8-99f0-4k1g-dd6f-6789abcdef01', 'tk6', 'NoSQL', 'NoSQL databases overview', 1, '444h55f6-77d8-4i9e-bb4d-456789abcdef', datetime('now'), datetime('now')),
('777k88i9-aa01-4l2h-ee7g-789abcdef012', 'tk1', 'Programming', 'Programming concepts and paradigms (updated)', 2, NULL, datetime('now'), datetime('now')),
('888l99j0-bb12-4m3i-ff8h-89abcdef0123', 'tk2', 'JavaScript', 'Modern JS, TypeScript, and frameworks', 2, '777k88i9-aa01-4l2h-ee7g-789abcdef012', datetime('now'), datetime('now')),
('999m00k1-cc23-4n4j-gg9i-90abcdef01234', 'tk3', 'Python', 'Python with data science and AI', 2, '777k88i9-aa01-4l2h-ee7g-789abcdef012', datetime('now'), datetime('now'));

-- Resources
INSERT INTO resources (id, topicId, url, description, type, createdAt, updatedAt) VALUES
('r1a2b3c4-d5e6-7f8g-9h0i-1j2k3l4m5n6o', '222f33d4-55b6-4g7c-99b2-234567abcdef', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', 'MDN JavaScript Docs', 'article', datetime('now'), datetime('now')),
('r2b3c4d5-e6f7-8g9h-0i1j-2k3l4m5n6o7p', '222f33d4-55b6-4g7c-99b2-234567abcdef', 'https://www.youtube.com/watch?v=W6NZfCO5SIk', 'JavaScript Tutorial Video', 'video', datetime('now'), datetime('now')),
('r3c4d5e6-f7g8-9h0i-1j2k-3l4m5n6o7p8q', '333g44e5-66c7-4h8d-aa3c-345678abcdef', 'https://www.python.org/doc/', 'Official Python Docs', 'article', datetime('now'), datetime('now')),
('r4d5e6f7-g8h9-0i1j-2k3l-4m5n6o7p8q9r', '555i66g7-88e9-4j0f-cc5e-56789abcdef0', 'https://www.w3schools.com/sql/', 'SQL Tutorial', 'article', datetime('now'), datetime('now')),
('r5e6f7g8-h9i0-1j2k-3l4m-5n6o7p8q9r0s', '666j77h8-99f0-4k1g-dd6f-6789abcdef01', 'https://www.mongodb.com/nosql-explained', 'NoSQL Overview', 'article', datetime('now'), datetime('now')),
('r6f7g8h9-i0j1-2k3l-4m5n-6o7p8q9r0s1t', '111e22c3-44a5-4f6b-88a1-123456abcdef', 'https://www.freecodecamp.org/news/learn-to-code/', 'General Programming Guide', 'article', datetime('now'), datetime('now'));

-- Root: Programming (alternative structure)
INSERT INTO topics (id, topicKey, name, content, version, parentTopicId, createdAt, updatedAt) VALUES
('aaaa1111-1111-1111-1111-111111111111', 'aaaa1111-aaaa-1111-aaaa-111111111111', 'Programming', 'All about programming languages', 1, NULL, datetime('now'), datetime('now'));

-- Level 2 under Programming
INSERT INTO topics (id, topicKey, name, content, version, parentTopicId, createdAt, updatedAt) VALUES
('bbbb2222-2222-2222-2222-222222222222', 'bbbb2222-bbbb-2222-bbbb-222222222222', 'JavaScript', 'JavaScript language and frameworks', 1, 'aaaa1111-1111-1111-1111-111111111111', datetime('now'), datetime('now')),
('cccc3333-3333-3333-3333-333333333333', 'cccc3333-cccc-3333-cccc-333333333333', 'Python', 'Python language and frameworks', 1, 'aaaa1111-1111-1111-1111-111111111111', datetime('now'), datetime('now'));

-- Level 3 under JavaScript
INSERT INTO topics (id, topicKey, name, content, version, parentTopicId, createdAt, updatedAt) VALUES
('dddd4444-4444-4444-4444-444444444444', 'dddd4444-dddd-4444-dddd-444444444444', 'Node.js', 'Node.js runtime and ecosystem', 1, 'bbbb2222-2222-2222-2222-222222222222', datetime('now'), datetime('now')),
('eeee5555-5555-5555-5555-555555555555', 'eeee5555-eeee-5555-eeee-555555555555', 'React', 'React library for UI development', 1, 'bbbb2222-2222-2222-2222-222222222222', datetime('now'), datetime('now'));

-- Level 3 under Python
INSERT INTO topics (id, topicKey, name, content, version, parentTopicId, createdAt, updatedAt) VALUES
('ffff6666-6666-6666-6666-666666666666', 'ffff6666-ffff-6666-ffff-666666666666', 'Django', 'Django web framework', 1, 'cccc3333-3333-3333-3333-333333333333', datetime('now'), datetime('now')),
('gggg7777-7777-7777-7777-777777777777', 'gggg7777-gggg-7777-gggg-777777777777', 'Flask', 'Flask micro framework', 1, 'cccc3333-3333-3333-3333-333333333333', datetime('now'), datetime('now'));