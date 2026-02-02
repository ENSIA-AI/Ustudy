# Schema Verification Report

## Executive Summary
**Status: ❌ CRITICAL MISMATCHES FOUND**

The current models do NOT align with the provided PostgreSQL schema. Below is a detailed breakdown of incompatibilities.

---

## 1. TABLE STRUCTURE MISMATCHES

### Community Model Issues

#### Current Implementation (Incorrect)
- Table name: `communities` ❌
- Columns: `id` (SERIAL), `name`, `description`, `image` (BYTEA), `image_filename`, `created_by`, `created_at`, `updated_at`, `members_count`
- Uses custom `community_interests` table with `interest_name` (text)
- Uses `community_members` tracking table

#### Schema Definition (Correct)
- Table name: `community` ✅
- Columns: `community_id` (UUID), `community_name`, `owner_id` (UUID), `community_description`, `communinty_image` (TEXT), `community_members` (INTEGER), `created_at`
- Links via `community_interests` join table with `interest_id` (UUID FK)
- NO separate members tracking table (members count is hardcoded field)

#### Required Changes
| Field | Current | Schema | Fix |
|-------|---------|--------|-----|
| Table name | `communities` | `community` | Rename |
| Primary key | `id` (SERIAL) | `community_id` (UUID) | Change to UUID |
| name | `name` (text) | `community_name` (text) | Rename |
| description | `description` (text) | `community_description` (text) | Rename |
| image | `image` (BYTEA) + `image_filename` | `communinty_image` (TEXT) | Change to URL string |
| owner | `created_by` (integer) | `owner_id` (UUID) | Change type + rename |
| members | `members_count` auto-managed | `community_members` (INTEGER) | Change to stored count |
| updated_at | ✓ present | ❌ NOT in schema | REMOVE |
| community_interests | custom text storage | FK to `interest_id` (UUID) | Change structure |
| community_members | separate table | ❌ NOT in schema | REMOVE |

---

### Post Model Issues

#### Current Implementation (Incorrect)
- Table name: `community_posts` ❌
- Columns: `id` (SERIAL), `community_id`, `created_by`, `title`, `text_content`, `image` (BYTEA), `image_filename`, `up_votes` (INTEGER), `comments_count`, `created_at`, `updated_at`
- Uses `post_votes` table with `vote_type` (text: 'upvote'/'downvote')
- Uses `post_comments` table

#### Schema Definition (Correct)
- Table name: `post` ✅
- Columns: `post_id` (UUID), `author_id` (UUID), `community_id` (UUID), `title` (text), `text_content` (text), `post_image` (TEXT), `created_at`
- Uses `post_votes` table with `vote` (USER-DEFINED enum type)
- NO `up_votes` or `comments_count` fields (voting handled via post_votes table)
- NO `updated_at` field

#### Required Changes
| Field | Current | Schema | Fix |
|-------|---------|--------|-----|
| Table name | `community_posts` | `post` | Rename |
| Primary key | `id` (SERIAL) | `post_id` (UUID) | Change to UUID |
| author | `created_by` (integer) | `author_id` (UUID) | Change type + rename |
| image | `image` (BYTEA) + `image_filename` | `post_image` (TEXT) | Change to URL string, remove filename |
| up_votes | ✓ present | ❌ NOT in schema | REMOVE |
| comments_count | ✓ present | ❌ NOT in schema | REMOVE |
| updated_at | ✓ present | ❌ NOT in schema | REMOVE |
| post_votes.vote_type | text ('upvote'/'downvote') | ENUM type `vote` | Use enum |

---

### Comment Model Issues

#### Current Implementation (Incorrect)
- Table name: `post_comments` ❌
- Columns: `id` (SERIAL), `post_id`, `user_id`, `text_content`, `created_at`, `updated_at`
- NO voting system

#### Schema Definition (Correct)
- Table name: `comment` ✅
- Columns: `comment_id` (UUID), `owner_id` (UUID), `post_id` (UUID), `text_content` (text), `created_at`
- Has separate `comment_votes` table with enum voting

#### Required Changes
| Field | Current | Schema | Fix |
|-------|---------|--------|-----|
| Table name | `post_comments` | `comment` | Rename |
| Primary key | `id` (SERIAL) | `comment_id` (UUID) | Change to UUID |
| user | `user_id` | `owner_id` (UUID) | Rename |
| updated_at | ✓ present | ❌ NOT in schema | REMOVE |
| Voting | ❌ NOT implemented | ✓ comment_votes table | ADD voting support |

---

## 2. FOREIGN KEY MISMATCHES

### Community
- Current: `created_by` → integer
- Schema: `owner_id` → users(id) as UUID
- **Fix**: Change column type and name

### Post
- Current: `created_by` → integer, `community_id` → integer
- Schema: `author_id` → users(id) as UUID, `community_id` → community(community_id) as UUID
- **Fix**: Change types, rename author field

### Comment
- Current: `user_id` → integer, `post_id` → integer
- Schema: `owner_id` → users(id) as UUID, `post_id` → post(post_id) as UUID
- **Fix**: Change types, rename owner field

---

## 3. DATA TYPE MISMATCHES

### UUIDs vs SERIAL
All primary keys and user references:
- **Current**: SERIAL integers
- **Schema**: UUID with `uuid_generate_v4()` default
- **Impact**: Every table needs migration to UUID

### Image Storage
- **Current**: BYTEA (binary blob) + separate filename field
- **Schema**: TEXT (URL string only)
- **Impact**: No binary image storage; images stored as URLs

### Voting System
- **Current**: Custom integer tracking (`up_votes` field) with text vote_type
- **Schema**: Dedicated enum-based voting tables (`post_votes`, `comment_votes` with `vote` enum)
- **Impact**: Voting must use enum type from database

---

## 4. TRACKING TABLES

### Community Members
- **Current**: Separate `community_members` table + `members_count` auto-updated
- **Schema**: Single integer field `community_members` in community table
- **Issue**: Schema has NO tracking table; member count is stored value only
- **Fix**: Decide on implementation approach (stored vs computed)

---

## 5. CRITICAL ISSUES SUMMARY

| Issue | Severity | Models Affected | Fix Required |
|-------|----------|-----------------|--------------|
| Table names wrong | HIGH | All 3 | Rename: communities→community, community_posts→post, post_comments→comment |
| SERIAL→UUID migration | CRITICAL | All 3 | All PKs and FKs to users must be UUID |
| created_by→author_id/owner_id | HIGH | post, comment | Field rename + type change |
| BYTEA→TEXT image storage | MEDIUM | post, community | Change type + drop filename field |
| Missing voting system | MEDIUM | comment | Implement comment_votes with enums |
| up_votes/comments_count tracking | MEDIUM | post | Remove fields, use voting tables |
| Member count tracking | MEDIUM | community | Clarify: computed vs stored |

---

## 6. MIGRATION PATH REQUIRED

### Step 1: Database Layer
- [ ] Rewrite migration file 002_communities_posts.sql with:
  - UUID types for all IDs
  - Correct table names (community, post, comment)
  - Correct column names (community_name, owner_id, author_id, communinty_image, post_image)
  - Enum types for voting (if not already defined in schema)
  - Remove: image_filename, up_votes, comments_count, updated_at
  - Remove separate tracking tables

### Step 2: Community Model
- [ ] Update all table references: `communities` → `community`
- [ ] Update column references: `id` → `community_id`, `created_by` → `owner_id`, `name` → `community_name`, etc.
- [ ] Change image handling from BYTEA to TEXT (URL)
- [ ] Implement UUID support with uuid-generate-v4()
- [ ] Update interest linking to use `interest_id` FK instead of text names
- [ ] Adjust member tracking logic

### Step 3: Post Model
- [ ] Update table references: `community_posts` → `post`, `post_comments` → `comment`
- [ ] Update column references: `id` → `post_id`, `created_by` → `author_id`, etc.
- [ ] Change voting system to use enum-based post_votes
- [ ] Remove up_votes and comments_count tracking
- [ ] Change image handling to TEXT (URL)
- [ ] Implement UUID support
- [ ] Implement comment voting system with enums

### Step 4: Post Model (Comments)
- [ ] Create proper comment model for `comment` table operations
- [ ] Implement comment voting with enum types
- [ ] Update foreign keys to use UUIDs

### Step 5: Controllers
- [ ] Update all queries to use new table/column names
- [ ] Update response formatting for API clients
- [ ] Adjust voting logic to work with enums

---

## 7. DATA LOSS RISKS

⚠️ **WARNING**: The following will be lost during migration:
- All existing image binary data (need URL conversion process)
- Vote tracking history (integer votes vs enum system)
- Member join history (moving to stored count)
- Comment update history (removing updated_at)
- Post update history (removing updated_at)

---

## 8. VERIFICATION CHECKLIST

Before deployment, verify:
- [ ] All UUIDs properly generated with uuid_generate_v4()
- [ ] All foreign keys properly reference users(id) as UUIDs
- [ ] Interest linking uses interest_id FK correctly
- [ ] Voting enum type properly defined
- [ ] No references to removed fields (up_votes, comments_count, etc.)
- [ ] Image URLs properly stored and retrieved
- [ ] Member count field properly managed
- [ ] Comments voting system functional with enums
- [ ] All 24 endpoints still work
- [ ] No null constraint violations

---

## Files Requiring Updates

1. **Migration**: `/backend/migrations/002_communities_posts.sql` (currently empty)
2. **Model**: `/backend/src/models/communityModel.js` (233 lines)
3. **Model**: `/backend/src/models/postModel.js` (300 lines)
4. **Controllers**: `/backend/src/controllers/communityController.js`
5. **Controllers**: `/backend/src/controllers/postController.js`
6. **Routes**: May need minor adjustments for new field names

---

## Conclusion

The current implementation is **NOT compatible** with the provided schema. Substantial refactoring is required at the database, model, and controller layers to align with the UUID-based, enum-driven schema design provided.

**Estimated Effort**: 4-6 hours for complete migration
**Risk Level**: HIGH (data type changes, structural reorganization)
**Testing Required**: Full integration testing after migration
