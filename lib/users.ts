import clientPromise from "./mongodb";

export type StoredUser = {
  username: string;
  usernameKey: string;
  passwordHash: string;
  createdAt: Date;
};

let usersIndexPromise: Promise<string> | undefined;

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export async function getUsersCollection() {
  const client = await clientPromise;
  const users = client.db().collection<StoredUser>("users");
  usersIndexPromise ??= users.createIndex({ usernameKey: 1 }, { unique: true });
  await usersIndexPromise;
  return users;
}
