export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export function toAuthUser(profile: {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
}): AuthUser {
  const name = [profile.first_name, profile.last_name].filter(Boolean).join(" ") || profile.username;
  return {
    id: String(profile.id),
    name,
    email: profile.email,
  };
}
