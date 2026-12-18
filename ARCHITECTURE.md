# Architecture

```mermaid
flowchart LR
  M[Expo mobile] -->|REST / JWT| A[Express API]
  M <-->|Authenticated Socket.IO| A
  A --> P[Prisma]
  P --> D[(PostgreSQL)]
```

## Database entities

The executable schema is `backend/prisma/schema.prisma` (19 models). ProfileCategory, ProfileSkill and ProfileTool normalize expertise. A ClientProfile is optional; every account starts with client access. Creating a freelancer profile adds the freelancer role. Contacts and Social records use explicit visibility. Conversation.directKey uniquely identifies a sorted pair of user IDs; Member authorizes access and stores last read time. Message uses a unique sender/client ID for retry deduplication.

```mermaid
erDiagram
 USER ||--o| PROFILE : owns
 USER ||--o| CLIENT_PROFILE : owns
 PROFILE ||--o{ PROFILE_CATEGORY : selects
 CATEGORY ||--o{ PROFILE_CATEGORY : maps
 PROFILE ||--o{ PROFILE_SKILL : has
 SKILL ||--o{ PROFILE_SKILL : maps
 PROFILE ||--o{ PROFILE_TOOL : uses
 TOOL ||--o{ PROFILE_TOOL : maps
 PROFILE ||--o{ CONTACT : contains
 PROFILE ||--o{ SOCIAL : contains
 PROFILE ||--o{ PORTFOLIO : contains
 USER ||--o{ BOOKMARK : saves
 PROFILE ||--o{ BOOKMARK : saved
 USER ||--o{ MEMBER : joins
 CONVERSATION ||--|{ MEMBER : contains
 CONVERSATION ||--o{ MESSAGE : stores
 USER ||--o{ MESSAGE : sends
 USER ||--o{ BLOCK : initiates
 USER ||--o{ REPORT : submits
```

## REST API (prefix /api/v1)

| Method | Route | Description |
|---|---|---|
| GET | /health | Database health |
| POST | /auth/register | Register |
| GET | /captcha | Issue a single-use login challenge (id and PNG data URL) |
| POST | /auth/login | Sign in with email, password, captchaId, and six-digit captchaCode string |
| GET | /me | Current account |
| GET | /metadata | Skills, categories, tools |
| GET/PUT | /profile/me | View/replace own freelancer profile |
| GET/PUT | /client/me | View/update client profile |
| GET | /profiles | Filtered paginated search |
| GET | /profiles/:id | Published profile |
| GET | /bookmarks | Saved profiles |
| PUT/DELETE | /bookmarks/:id | Save/remove |
| GET/POST | /conversations | Inbox/start direct chat |
| GET/POST | /conversations/:id/messages | Read/send messages |
| POST | /conversations/:id/read | Mark conversation read |
| GET | /blocks | Block list |
| PUT/DELETE | /blocks/:id | Block/unblock user |
| POST | /reports | Submit report |
| GET | /admin/reports | Admin report list |
| PATCH | /admin/reports/:id | Admin report status |
| PATCH | /admin/users/:id | Admin account status |

All routes except health, register and login require Authorization: Bearer JWT. Sockets authenticate using handshake.auth.token and receive `message:new` only in the authenticated user's room. Sends go through REST, persist before broadcast, and return the saved message as acknowledgement. This MVP is single-server; a multi-instance deployment requires a shared Socket.IO adapter and additional delivery reliability controls.
