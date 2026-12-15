/**
 * Security Rule Verification Test Specification for SchoolCraft.
 * Covers all 12 "Dirty Dozen" adversarial payloads defined in security_spec.md.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const dirtyDozenTests: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated leaderboard_s3 create',
    operation: 'create',
    path: '/leaderboard_s3/u1_p1',
    auth: null,
    payload: { ownerId: 'u1', profileId: 'p1', username: 'Maxi', xp: 100, isPublic: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified email account create',
    operation: 'create',
    path: '/users/u1',
    auth: { uid: 'u1', email_verified: false },
    payload: { ownerId: 'u1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Identity spoofing on profile create',
    operation: 'create',
    path: '/users/u1/profiles/p1',
    auth: { uid: 'u1', email_verified: true },
    payload: { ownerId: 'u2', profileId: 'p1', username: 'Maxi' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Cross-tenant profile read',
    operation: 'get',
    path: '/users/u1/profiles/p1',
    auth: { uid: 'u2', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow ghost field injection on leaderboard_s3',
    operation: 'update',
    path: '/leaderboard_s3/u1_p1',
    auth: { uid: 'u1', email_verified: true },
    payload: { xp: 200, isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'PII or deprecated credential injection in leaderboard_s3 or profile',
    operation: 'create',
    path: '/leaderboard_s3/u1_p2',
    auth: { uid: 'u1', email_verified: true },
    payload: { ownerId: 'u1', profileId: 'p2', username: 'Maxi', displayName: 'Max Mustermann', isPublic: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Path variable ID poisoning',
    operation: 'create',
    path: '/leaderboard_s3/bad$id%with@symbols',
    auth: { uid: 'u1', email_verified: true },
    payload: { ownerId: 'u1', profileId: 'p1', username: 'Maxi', isPublic: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable username or ownerId tampering on profile update',
    operation: 'update',
    path: '/users/u1/profiles/p1',
    auth: { uid: 'u1', email_verified: true },
    payload: { username: 'SpoofedUser', ownerId: 'u2' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Client timestamp forgery on account create',
    operation: 'create',
    path: '/users/u1',
    auth: { uid: 'u1', email_verified: true },
    payload: { ownerId: 'u1', createdAt: '2020-01-01T00:00:00Z', updatedAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Array exhaustion exceeding 30 achievement items',
    operation: 'update',
    path: '/users/u1/profiles/p1',
    auth: { uid: 'u1', email_verified: true },
    payload: { achievementIds: Array.from({ length: 35 }, (_, i) => `ach_${i}`) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Invariant poisoning (totalCorrect > totalAnswered or malformed hex color)',
    operation: 'update',
    path: '/users/u1/profiles/p1',
    auth: { uid: 'u1', email_verified: true },
    payload: {
      totalCorrect: 500,
      totalAnswered: 10,
      avatarConfig: { skinTone: 'javascript:alert(1)', hairColor: '#000000', shirtColor: '#000000', pantsColor: '#000000' },
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Deprecated legacy leaderboard write or cross-owner hijack',
    operation: 'create',
    path: '/leaderboard/u2_p1',
    auth: { uid: 'u2', email_verified: true },
    payload: { ownerId: 'u2', profileId: 'p1', username: 'Intruder', xp: 999999, isPublic: true },
    expected: 'PERMISSION_DENIED',
  },
];
