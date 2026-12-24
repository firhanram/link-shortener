CREATE TABLE files (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  pages INTEGER,
  claimed INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX files_unclaimed ON files (created_at) WHERE claimed = 0;

CREATE TABLE links (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  url TEXT,
  file_id TEXT REFERENCES files (id),
  disposition TEXT NOT NULL DEFAULT 'view' CHECK (disposition IN ('view', 'download')),
  expires_at INTEGER,
  created_at INTEGER NOT NULL,
  CHECK ((url IS NULL) <> (file_id IS NULL))
);

CREATE TABLE clicks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  link_id TEXT NOT NULL REFERENCES links (id) ON DELETE CASCADE,
  at INTEGER NOT NULL,
  via_bio INTEGER NOT NULL DEFAULT 0,
  referrer TEXT,
  country TEXT,
  device TEXT NOT NULL,
  visitor TEXT
);
CREATE INDEX clicks_at ON clicks (at);
CREATE INDEX clicks_link_at ON clicks (link_id, at);

CREATE TABLE bio_views (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at INTEGER NOT NULL,
  visitor TEXT
);
CREATE INDEX bio_views_at ON bio_views (at);

CREATE TABLE bio_links (
  id TEXT PRIMARY KEY,
  link_id TEXT UNIQUE REFERENCES links (id) ON DELETE CASCADE,
  url TEXT,
  label TEXT,
  icon TEXT,
  favicon_key TEXT,
  visible INTEGER NOT NULL DEFAULT 1,
  position INTEGER NOT NULL,
  CHECK ((link_id IS NULL) <> (url IS NULL))
);

CREATE TABLE profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  bio TEXT NOT NULL,
  avatar_key TEXT,
  badges TEXT NOT NULL DEFAULT '[]',
  socials TEXT NOT NULL DEFAULT '[]',
  published_at INTEGER NOT NULL
);
INSERT INTO profile (id, name, tagline, bio, published_at)
VALUES (1, 'Firhan', '', '', unixepoch() * 1000);
